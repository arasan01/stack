#!/usr/bin/env bash
set -euo pipefail

revision=7f9115ce04354fef79cfccc44339c22770b5a82a
work=$(mktemp -d "$RUNNER_TEMP/darling.XXXXXXXX")
cd "$work"

git init -q
git remote add origin https://github.com/darlinghq/darling.git
git fetch --depth 1 --no-tags origin "$revision"
git checkout --detach "$revision"

sudo apt-get update
sudo apt-get install -y --no-install-recommends devscripts equivs debhelper git-lfs xdg-user-dirs libcap2-bin
sudo mk-build-deps -i -r -t 'apt-get --no-install-recommends -y' debian/control

GIT_LFS_SKIP_SMUDGE=1 git submodule update --init --recursive --depth 1 --jobs 8
git -C src/external/icu lfs pull
git -C src/external/swift lfs pull

# Use Ubuntu's CMake and Clang, not the runner's preinstalled toolchains.
export PATH="/usr/bin:$PATH"
# Match debian/rules: -O3 breaks libnetwork's assembly aliases.
# hdiutil links DiskArbitration, which is not part of the CLI component.
cmake -S . -B build -DCMAKE_INSTALL_PREFIX=/usr \
  -DCOMPONENTS=cli,dev_gui_stubs_common -DDARLING_ARCHS=x86_64 -DSWIFT_TOOLCHAIN=OFF -DENABLE_METAL=OFF \
  -DCMAKE_BUILD_TYPE=Release -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
  -DCMAKE_{C,CXX,OBJC,OBJCXX}_FLAGS_RELEASE='-O2 -DNDEBUG'
cmake --build build --parallel "$(nproc)"
sudo /usr/bin/cmake --install build
