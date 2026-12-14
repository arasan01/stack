import io
import json
import sys
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, "skills/twitter/scripts")
import fxtwitter as fx


class Twitter(unittest.TestCase):
    def test_post_urls_preserve_string_ids_but_drop_tracking(self):
        post = "19223372036854775809"
        for target in (post, f"https://x.com/demo/status/{post}?s=46&t=private",
                       f"https://twitter.com/i/web/status/{post}#fragment",
                       f"mobile.twitter.com/demo/status/{post}/photo/1",
                       f"x.com/demo/status/{post}?next=https://other.example",
                       f"https://fixupx.com/demo/status/{post}/video/2",
                       f"https://fxtwitter.com/demo/status/{post}"):
            with self.subTest(target=target):
                self.assertEqual(fx.endpoint(target), ("status", f"https://api.fxtwitter.com/2/status/{post}"))

    def test_profiles_and_pages(self):
        self.assertEqual(fx.endpoint("@github"), fx.endpoint("https://www.x.com/github/"))
        self.assertEqual(fx.endpoint("@github")[1], fx.API + "/profile/github")
        _, url = fx.endpoint("@github", "statuses", count=5, cursor="a&b+/=", lang="ja")
        self.assertEqual(urlsplit(url).path, "/2/profile/github/statuses")
        self.assertEqual(parse_qs(urlsplit(url).query), {"count": ["5"], "cursor": ["a&b+/="], "lang": ["ja"]})
        self.assertEqual(fx.endpoint("20", "thread")[1], fx.API + "/thread/20")
        self.assertEqual(fx.endpoint("20", "conversation", cursor="abc")[1], fx.API + "/conversation/20?cursor=abc")

    def test_invalid_targets_and_options(self):
        for target in ("https://x.com.evil.test/demo/status/20", "https://x.com@evil.test/status/20",
                       "https://x.com/search?q=test", "x.com/demo/status/no", "@a/b", "x.com/i/flow/login"):
            with self.subTest(target=target), self.assertRaises(ValueError):
                fx.endpoint(target)
        for args in [("@github", "thread"), ("20", "statuses"), ("@github", "statuses", 101),
                     ("20", "status", None, "cursor"), ("@github", "profile", None, None, "ja")]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                fx.endpoint(*args)

    @patch("fxtwitter.build_opener")
    def test_response_codes_and_shapes(self, opener):
        for payload in ({"code": 404, "results": []}, {"code": 200, "results": None}, {}, []):
            opener.return_value.open.return_value = io.BytesIO(json.dumps(payload).encode())
            with self.assertRaises(ValueError):
                fx.fetch(*fx.endpoint("@github", "statuses"))
        for mode, key, data in (("status", "status", {"id": "20"}), ("profile", "user", {"id": "1"}),
                                ("statuses", "results", [])):
            payload = {"code": 200, key: data}
            opener.return_value.open.return_value = io.BytesIO(json.dumps(payload).encode())
            self.assertEqual(fx.fetch(mode, fx.API), payload)
        self.assertIsNone(fx.NoRedirect().redirect_request(None, None, 302, "", {}, "https://example.com"))


if __name__ == "__main__":
    unittest.main()
