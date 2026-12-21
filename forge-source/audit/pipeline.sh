set -e
cd /private/tmp/claude-501/s/044102317328/scratchpad/audit
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
F="/Users/alexmcfadden/Library/Application Support/Claude/scratch-workspaces/eb7a34ec-7cc2-49d5-af30-c403bf4a22fe/6608821e-785a-451a-b29e-ca69317cfd0d/scratch-2026-12-17-fa7392/training/index.html"
rm -f sched.json; python3 mkbundle.py "$F" data.json b0x.js; echo "var OUTS=1;" > os.js; $JSC os.js b0x.js schfix.js > schout.txt; sed -n "2p" schout.txt | sed "s/^SCHED=//" > sched.json; head -1 schout.txt
python3 content.py data.json s1.json > log-content.txt
cp s1.json cur.json; python3 mkbundle.py "$F" cur.json bc.js; $JSC preall.js bc.js checker.js | tail -1 > vc.json; python3 weeks.py cur.json vc.json cur2.json --r9 > log-weeks.txt
for i in 1 2 3 4 5 6; do mv cur2.json cur.json; python3 mkbundle.py "$F" cur.json bc.js; $JSC preall.js bc.js checker.js | tail -1 > vc.json; n=$(python3 -c "import json;print(sum(1 for v in json.load(open('vc.json')) if v['rule'].startswith('R5') and v['ctx'].startswith('P:')))"); [ "$n" = 0 ] && break; python3 weeks.py cur.json vc.json cur2.json >> log-weeks.txt; done
python3 mkbundle.py "$F" cur.json bc.js; $JSC nro.js bc.js checker.js fixer2.js > s3.json; $JSC nr.js bc.js checker.js fixer2.js > log-fixer.txt
python3 ampm.py s3.json final.json > log-ampm.txt
python3 mkbundle.py "$F" final.json bf.js; echo AFTER; $JSC bf.js checker.js; $JSC preall.js bf.js checker.js | tail -1 > vf.json
