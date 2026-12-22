#!/usr/bin/env python3
"""Prints the PMI table for food/index.html: micronutrients per 100 g for each built-in plan food,
taken from the closest AUSNUT 2023 food in food/foods-au.json. Run after build_foods.py:
    python3 -I food/tools/plan_micros.py food/foods-au.json
Column order matches MIC in index.html: fb su sf na fe ca zn mg ka vc fo b12 va vd se io
"""
import json, sys
MAP = {  # plan food id: AUSNUT survey id (raw weights, like the plan)
 'milk':19101002,'rawmilk':19101005,'litemilk':19102001,'lfmilk':19101003,'egg':17101001,'yolk':17101009,'rump':18101027,'steak':18101030,'ribeye':18101032,
 'mince':18101011,'lmince':18101009,'roo':18201003,'liver':18401001,'chicken':18301022,'salmon':15101034,'barra':15101002,
 'sardine':15401010,'yog':19201001,'kefir':19201002,'cottage':19403002,'cheddar':19401003,'butter':14101001,'oil':14402007,
 'honey':27102002,'banana':16502001,'mango':16502014,'berries':16201008,'orange':16301003,'apple':16101015,'dates':16802009,
 'potato':24101009,'sweet':24302024,'rice':12102002,'oats':12101016,'bread':12201011,'avo':24705001,'broc':24202001,
 'leaves':24401004,'spinach':24401016,'onion':24802008,'walnut':22204021,'chuck':18101037,'lamb':18102033,'heart':18403001,
 'oyster':15202008,'mussel':15202001,'mackerel':15101028,'tsalmon':15401004,'brazil':22204005,'ghee':14102002,
 'lfyog':19201003,'tuna':15401015,'drum':18301018,'beans':25102013,'fveg':24803008,'soymilk':20102001,'tofu':20601003,'lentil':25102014}
d = json.load(open(sys.argv[1]))
cols = d['cols']; by = {r[0]: r for r in d['f']}
keys = ['fb','su','sf','na','fe','ca','zn','mg','ka','vc','fo','b12','va','vd','se','io']
out = []
for k, sid in MAP.items():
    r = by[sid]
    out.append(f"{k}:[{','.join(str(r[cols.index(c)]) for c in keys)}]")
print('const PMI={' + ','.join(out) + '};')
