"""Worked example: the look every other model file should match. Not used in the game."""
from vk import *
@sprite('s_hall', s=2, up=2.6, levels=[4])
def hall(l):
    pad(2, 'dirt', .03, .02); wall_stone(.18, .3, .03, 1.64, 1.4, .2, 'stone'); wall_planks(.24, .36, .23, 1.52, 1.28, .42, 'plank', trim='dark')
    a, b = gable(.24, .36, .63, 1.52, 1.28, .85, 'red', .14, 'x', wallc='wood', curve=.08); barge(.24, .36, .63, 1.52, 1.28, .85, 'end', .14); dragon(b[0]-.05, b[1], b[2]-.05, .5, 'plank')
    for i in range(5): shield(.42+i*.3, 1.72, .42, .13, (0, 1, 0), ['red', 'blue', 'gold', 'green', 'red'][i])
    door(1.78, 1.0, .2, .34, .5, 'r'); window(1.76, 1.0, .95, .2, .16, 'r')
    for y in (.62, 1.38): torch(1.9, y, .03, .5)
    barrel(.35, 1.88); barrel(.55, 1.9, r=.075, h=.16); banner(1.85, .25, .03, 1.3, along=(0, 1), c='blue')
@sprite('s_frost', s=1.5, up=2.2, levels=[5])
def frost(l):
    pad(1.5, 'snow', .04, .05, 'stone'); wall_stone(.3, .3, .03, .9, .9, .8, 'stone', mortar='slate'); box(.22, .22, .83, 1.06, 1.06, .1, 'steel'); a, b = gable(.3, .3, .93, .9, .9, .75, 'ice2', .14, 'x', wallc='dark', curve=.12, ridge='steel')
    icicles((.2, 1.32, .8), (1.3, 1.32, .8), 9, .16); rune(.75, 1.24, .35, .32, 'l', 1); rune(1.24, .75, .35, .32, 'r', 2); brazier(1.3, 1.32, .03, .12, 'steel', 'rune')
    for i in range(7): ball(.2+i*.18, 1.2+R.uniform(-.05, .05), 1.0+R.uniform(0, .06), .09, 'snow', 1.3, 1, .5)
if __name__ == '__main__': main()
