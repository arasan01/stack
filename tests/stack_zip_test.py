import io
import json
import subprocess
import sys
import tarfile
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

sys.path.insert(0, 'skills/arasan01-help/scripts')
import stack_zip as stack


class InstallArchive(unittest.TestCase):
    def test_omit_development_files_but_keep_examples_and_assets(self):
        with TemporaryDirectory() as folder:
            archive = Path(folder) / "stack.zip"
            subprocess.run(["bash", "tools/stack-archive.sh", archive], check=True)
            files = stack.read_files(archive)
        for path in files:
            self.assertFalse(path.startswith("skills/statechart/scripts/test/"), path)
            self.assertFalse(path.endswith((".test.ts", ".test-helper.ts", "/types.compile.ts")), path)
        for path in ("skills/statechart/scripts/statechart.ts",
                     "skills/arasan01-mode/scripts/check-plan.mjs",
                     "skills/arasan01-mode/scripts/watch-pr/watch-pr"):
            self.assertTrue(path in files, path)
        examples = subprocess.check_output([
            "git", "ls-tree", "-rz", "--name-only", "HEAD", "--",
            "skills/human-interface-design", "skills/launch-video/assets",
        ]).decode().split("\0")
        self.assertFalse(set(filter(None, examples)) - files.keys())


class Update(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.zip = self.root / "stack.zip"
        self.manifest = json.loads(Path("plugin.json").read_bytes())
        self.version = self.manifest["version"]
        self.files = {path: Path(path).read_bytes() for path in stack.REQUIRED}
        self.files["skills/kept/data"] = b"new"
        self.files["skills/kept/example.png"] = b"image"
        self.old = dict(self.files)
        self.old["skills/kept/data"] = b"old"
        self.old["skills/retired/example"] = b"retired"
        self.old["plugin.json"] = json.dumps(dict(self.manifest, version="1.0.0")).encode()
        self.before = self.metadata("1.0.0", "before")
        self.after = self.metadata(self.version, "after")
        self.pages = [{"plugins": [self.before["plugin"]], "next_cursor": None}]
        self.files[stack.INDEX] = json.dumps({
            "files": {p: stack.digest(b) for p, b in self.files.items()},
            "previous": {p: [stack.digest(b)] for p, b in self.old.items() if b != self.files.get(p)},
        }).encode()
        with ZipFile(self.zip, "w") as z:
            for path, content in self.files.items():
                z.writestr(path, content)

    def metadata(self, version, rid):
        plugin = dict(plugin_id="plugins_stack", scope="USER", discoverability="PRIVATE",
                      name="stack", current_release_id=rid, version=version)
        return dict(plugin=plugin, release=dict(release_id=rid, is_current=True, version=version))

    def stored(self, files):
        path = self.root / "current.tar.gz"
        with tarfile.open(path, "w:gz") as archive:
            for name, data in files.items():
                info = tarfile.TarInfo(name)
                info.size = len(data)
                archive.addfile(info, io.BytesIO(data))
        return path

    def plan(self):
        return stack.plan("update", self.zip, self.pages, self.before, self.stored(self.old))

    def test_sync_selects_once_from_complete_inventory(self):
        empty = [{"plugins": [], "next_cursor": None}]
        self.assertEqual(stack.plan("sync", self.zip, empty)["action"], "create_plugin")
        pages = [{"plugins": [], "next_cursor": "page2"}, *self.pages]
        read = stack.plan("sync", self.zip, pages)
        self.assertEqual(read, {"action": "get_owned_plugin_archive", "args": {"plugin_id": "plugins_stack"}})
        result = stack.plan("sync", self.zip, pages, self.before, self.stored(self.old))
        self.assertEqual(result, self.plan())
        for partial in [[], pages[:1], [{"plugins": []}], [{"plugins": 0, "next_cursor": None}],
                        [dict(pages[0], plugins=pages[1]["plugins"]), pages[1]]]:
            with self.assertRaises(ValueError):
                stack.plan("sync", self.zip, partial)
        with self.assertRaises(ValueError):
            stack.plan("sync", self.zip, empty, self.before, self.stored(self.old))

    def test_workspace_create_and_readback(self):
        inventory = dict(scope="WORKSPACE", ownership_confirmed=True, owned_stack=[])
        plan = stack.plan("sync", self.zip, inventory)
        self.assertEqual(plan["action"], "create_plugin")
        self.assertEqual(plan["args"], {"archive": str(self.zip.resolve())})
        self.after["plugin"].update(scope="WORKSPACE", workspace_id="team")
        receipt = dict(self.after["plugin"], release_id="after", status="created")
        saved = self.stored(self.files)
        self.assertEqual(stack.verify(plan, receipt, self.after, saved), 2)
        for change in [dict(scope="USER"), dict(workspace_id="other"), dict(discoverability="LISTED")]:
            with self.assertRaises(ValueError):
                stack.verify(plan, dict(receipt, **change), self.after, saved)
        for bad in [{}, dict(inventory, ownership_confirmed=False), dict(inventory, scope="USER"),
                    dict(inventory, owned_stack=[self.before["plugin"]]),
                    dict(inventory, plugins=[]), dict(plugins=[], next_cursor=None)]:
            with self.assertRaises(ValueError):
                stack.plan("sync", self.zip, bad)
        with self.assertRaises(ValueError):
            stack.plan("update", self.zip, inventory)

    def test_workspace_update_keeps_destination(self):
        for state in (self.before, self.after):
            state["plugin"].update(scope="WORKSPACE", workspace_id="team", discoverability="UNLISTED")
        plugin = self.before["plugin"]
        inventory = dict(scope="WORKSPACE", ownership_confirmed=True, owned_stack=[dict(plugin)])
        read = stack.plan("sync", self.zip, inventory)
        self.assertEqual(read["action"], "get_owned_plugin_archive")
        self.assertEqual(read["args"]["plugin_id"], plugin["plugin_id"])
        current = self.stored(self.old)
        for change in [dict(workspace_id="other"), dict(discoverability="PRIVATE"),
                       dict(plugin_id="plugins_other"), dict(scope="USER")]:
            with self.assertRaises(ValueError):
                stack.plan("sync", self.zip, inventory, dict(self.before, plugin=dict(plugin, **change)), current)
        for matches in [[plugin, plugin], [dict(plugin, workspace_id="")], [dict(plugin, name="other")]]:
            with self.assertRaises(ValueError):
                stack.plan("sync", self.zip, dict(inventory, owned_stack=matches))
        plan = stack.plan("sync", self.zip, inventory, self.before, current)
        self.assertEqual(plan["action"], "update_plugin")
        self.assertEqual(plan["args"]["delete_paths"], ["skills/retired/example"])
        self.assertEqual(plan["args"]["expected_release_id"], "before")
        receipt = dict(self.after["plugin"], release_id="after", status="updated")
        saved = self.stored(self.files)
        self.assertEqual(stack.verify(plan, receipt, self.after, saved), 2)
        retry = dict(inventory, owned_stack=[self.after["plugin"]])
        self.assertEqual(stack.plan("sync", self.zip, retry, self.after, saved)["action"], "noop")
        self.after["plugin"]["workspace_id"] = "other"
        with self.assertRaises(ValueError):
            stack.verify(plan, dict(receipt, workspace_id="other"), self.after, saved)

    def test_create_and_wrong_intent(self):
        empty = [{"plugins": [], "next_cursor": None}]
        self.assertEqual(stack.plan("install", self.zip, empty)["action"], "create_plugin")
        for mode, pages in [("update", empty), ("install", self.pages), ("install", []),
                            ("install", [dict(empty[0], next_cursor="more")])]:
            with self.assertRaises(ValueError):
                stack.plan(mode, self.zip, pages)

    def test_ambiguous_or_stale(self):
        self.pages[0]["plugins"] *= 2
        with self.assertRaises(ValueError):
            self.plan()
        self.pages[0]["plugins"].pop()
        self.before["release"]["release_id"] = "other"
        with self.assertRaises(ValueError):
            self.plan()

    def test_overlay_retry_and_readback(self):
        plan = self.plan()
        self.assertEqual(plan, self.plan())
        self.assertEqual(plan["args"]["delete_paths"], ["skills/retired/example"])
        self.assertEqual(plan["args"]["expected_release_id"], "before")
        self.assertEqual(plan["args"]["plugin_id"], "plugins_stack")
        receipt = dict(self.after["plugin"], release_id="after", status="updated")
        self.assertTrue(stack.verify(plan, receipt, self.after, self.stored(self.files)))
        pages = [{"plugins": [self.after["plugin"]], "next_cursor": None}]
        retry = stack.plan("update", self.zip, pages, self.after, self.stored(self.files))
        self.assertEqual(retry["action"], "noop")
        for change in [{"skills/retired/example": b"retired"}, {"skills/kept/data": b"wrong"},
                       {stack.COMPAT: b'{"interface":{"category":"Other"}}'}]:
            with self.assertRaises(ValueError):
                stack.verify(plan, receipt, self.after, self.stored({**self.files, **change}))
        with self.assertRaises(ValueError):
            stack.verify(plan, dict(receipt, release_id="another"), self.after, self.stored(self.files))

    def test_create_readback_and_unexpected_category(self):
        plan = stack.plan("install", self.zip, [{"plugins": [], "next_cursor": None}])
        receipt = dict(self.after["plugin"], release_id="after", status="created")
        ui = dict(self.manifest["extensions"]["com.openai"]["interface"],
                  longDescription=self.manifest["description"])
        compat = dict(name="stack", version=self.version, hooks="./hooks/hooks.json",
                      description=self.manifest["description"], skills="./skills", interface=ui)
        self.files[stack.COMPAT] = json.dumps(compat).encode()
        self.assertEqual(stack.verify(plan, receipt, self.after, self.stored(self.files)), 2)
        ui["category"] = "Other"
        self.files[stack.COMPAT] = json.dumps(compat).encode()
        with self.assertRaises(ValueError):
            stack.verify(plan, receipt, self.after, self.stored(self.files))

    def test_downgrade_and_same_version_drift(self):
        for value in ("999.0.0", self.version):
            state = self.metadata(value, "before")
            pages = [{"plugins": [state["plugin"]]}]
            files = dict(self.old)
            files["plugin.json"] = json.dumps(dict(self.manifest, version=value)).encode()
            with self.assertRaises(ValueError):
                stack.plan("update", self.zip, pages, state, self.stored(files))

    def test_scope_and_settings(self):
        self.before["plugin"]["scope"] = "WORKSPACE"
        with self.assertRaises(ValueError):
            self.plan()
        self.before["plugin"]["scope"] = "USER"
        manifest = json.loads(self.old["plugin.json"])
        manifest["extensions"]["com.openai"]["interface"]["defaultPrompt"] = "personal"
        self.old["plugin.json"] = json.dumps(manifest).encode()
        with self.assertRaises(ValueError):
            self.plan()

    def test_crlf_text_and_changed_binary(self):
        self.old["hooks/hooks.json"] = self.old["hooks/hooks.json"].replace(b"\n", b"\r\n")
        self.assertEqual(self.plan()["action"], "update_plugin")
        self.old["skills/kept/example.png"] += b"\r\n"
        with self.assertRaises(ValueError):
            self.plan()

    def test_creator_metadata_and_icon_do_not_block_verify_or_sync(self):
        plan = self.plan()
        receipt = dict(self.after["plugin"], release_id="after", status="updated")
        manifest = json.loads(self.files["plugin.json"])
        manifest["author"] = {"name": "Workspace member"}
        ui = manifest["extensions"]["com.openai"]["interface"]
        ui.update(developerName="Workspace member", logo="./other.png")
        del ui["composerIcon"]
        compat = dict(name="stack", version=self.version, hooks="./hooks/hooks.json",
                      description=manifest["description"], skills="./skills",
                      interface=dict(ui, longDescription=manifest["description"],
                                     developerName="Uploader", composerIcon="./generated.png"))
        files = dict(self.files)
        files["plugin.json"] = json.dumps(manifest).encode()
        files[stack.COMPAT] = json.dumps(compat).encode()
        pages = [{"plugins": [self.after["plugin"]], "next_cursor": None}]
        for icon in (None, b"reencoded"):
            if icon is None:
                del files["assets/stack-icon.png"]
            else:
                files["assets/stack-icon.png"] = icon
            saved = self.stored(files)
            self.assertEqual(stack.verify(plan, receipt, self.after, saved), 2)
            self.assertEqual(stack.plan("sync", self.zip, pages, self.after, saved)["action"], "noop")
        for path in ("hooks/hooks.json", "skills/kept/example.png", "skills/kept/data"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                stack.verify(plan, receipt, self.after, self.stored({**files, path: b"changed"}))
        compat["interface"]["defaultPrompt"] = "unexpected"
        files[stack.COMPAT] = json.dumps(compat).encode()
        with self.assertRaises(ValueError):
            stack.verify(plan, receipt, self.after, self.stored(files))

    def test_update_accepts_display_changes(self):
        m = json.loads(self.old["plugin.json"])
        m["extensions"]["com.openai"]["interface"].update(developerName="Uploader", logo="other.png")
        self.old["plugin.json"] = json.dumps(m).encode()
        self.old["assets/stack-icon.png"] = b"custom"
        self.assertEqual(self.plan()["action"], "update_plugin")

    def test_preserve_edits(self):
        for path in ["skills/retired/example", "skills/kept/data", "skills/my-file"]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                stack.plan("update", self.zip, self.pages, self.before,
                           self.stored({**self.old, path: b"custom"}))


unittest.main()
