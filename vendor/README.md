# Bundled Public Suffix List

`public_suffix_list.dat` was downloaded from the canonical
https://publicsuffix.org/list/public_suffix_list.dat on 2026-11-07.

- Upstream version: `2026-11-06_09-01-47_UTC`
- Upstream commit: `94ec5df7273926560d91e77c002000ba1a53fec4`
- SHA-256: `027fe126522e646b2335c3d564750d7223f0994a1a460107ce4f3a40bd682310`
- License: Mozilla Public License 2.0, copied in `MPL-2.0.txt` for this repository. The
  XPI ships only `public_suffix_list.dat`, whose own header carries the MPL 2.0 notice
  and the licence URL, as the MPL allows.

This file includes ICANN and PRIVATE sections. Update it from the canonical
URL before a release and run the domain-scope tests. No `psl` npm package is
bundled or required.

# Bundled QR code reader

`zxing/zxing-reader.js` and `zxing/zxing_reader.wasm` are copied unchanged from the npm
package [`zxing-wasm`](https://github.com/Sec-ant/zxing-wasm) 3.1.8
(`https://registry.npmjs.org/zxing-wasm/-/zxing-wasm-3.1.8.tgz`, integrity
`sha512-FpxLK7/lfZrlnmqoRUZd+4qpVlYabsuPx6tRxzN7V/E9IwijQ1dOJSlJGHoA2Yc62hkdvzDD8+qjRPGUx+5j+g==`).

| File in this repository | File in the package | SHA-256 |
| --- | --- | --- |
| `zxing/zxing-reader.js` | `dist/iife/reader/index.js` | `7eae17ea3809796ea13b63d175a404dcea1e2f737697e90656fb374b16583758` |
| `zxing/zxing_reader.wasm` | `dist/reader/zxing_reader.wasm` | `8451d7fe72f3d8e9ced56c7b6805e8bab88a0c218bfcd25c47c0a999e8188f3d` |

The WebAssembly module is zxing-wasm's build of
[ZXing-C++](https://github.com/zxing-cpp/zxing-cpp) at commit
`f66b8ab4909e2ce33a1dc68add372e8d2ef99007`. Its build instructions are in the zxing-wasm
README. zxing-wasm is licensed under the MIT License (`zxing/LICENSE-zxing-wasm.txt`),
ZXing-C++ under the Apache License 2.0 (`zxing/LICENSE-zxing-cpp.txt`). The licence texts
stay in this repository; the XPI ships only the two files above, because the add-on
review rejects files the add-on does not use.

By default zxing-wasm loads its `.wasm` file from a CDN. Link Guard always passes a
`locateFile` override that points to the bundled copy, so the reader never makes a
network request. To update it, replace both files from the same package version, update
the checksums above and run the tests and a manual QR check in Thunderbird.
