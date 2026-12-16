#!/bin/sh
# Regenerate every derived file from spec.js. Run from this folder: sh build_all.sh
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
node gen_configs.js
node acl_check.js
node gen_tables.js
node gen_diagrams.js
node build_docs.js
node gen_pptx.js
(cd ../09_Presentation && soffice --headless --convert-to pdf G6_SENG423_Presentation.pptx)
echo "All files regenerated."
