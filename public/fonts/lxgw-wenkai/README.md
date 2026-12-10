# LXGW WenKai Regular 1.530

Chinese display font for the practice and article detail titles. Body text and code use their existing fonts.

- Upstream: https://github.com/lxgw/LxgwWenKai/tree/v1.530
- Web subsets: https://github.com/CMBill/lxgw-wenkai-web
- Pinned package: `@callmebill/lxgw-wenkai-web@1.530.0`, `lxgwwenkai-regular/`
- License: SIL Open Font License 1.1; see `OFL.txt`.

Only the regular (400) weight is included. `app/fonts/chinese-title.css` retains the upstream Unicode ranges and points to these local WOFF2 files. Browsers load only the subsets needed for the visible title; no font CDN is contacted by visitors.
