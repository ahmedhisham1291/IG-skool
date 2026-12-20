# Lab: Multiplying decimals (one topic)

For the one-topic Year 8 lesson "Multiplying decimals" (Unit 4, book section 4.2, lesson
L8-4.2a): estimate by rounding each number to one figure, multiply without the points, put the
point back by counting decimal places, and check against the estimate. Same world and numbers as
the approved video (`pilots/multiplying-decimals-rich`, branch `w186-multiplying-rich`): the fabric
shop, the juice stand, Omar and the cat. Built with the lab kit (`lab.src.html`, docs/adr/0113).

| Tab | Topic practised | What the kid does |
| --- | --- | --- |
| Step 1 Slide | each decimal place makes the answer ten times smaller | taps 4 and 3 to make them 0.4 and 0.3; the digits 1 2 slide on the place value board (12, 1.2, 0.12); then slides them for 0.4 × 0.03 = 0.012 |
| Step 2 Cloth | the whole method | 34 × 2.5: taps the nearer end of each rounding ruler (30, 3: about 90), multiplies 34 × 25 = 850, drags the digits until the answer has 1 decimal place (85.0); the blue dot lands by the estimate flag |
| Step 3 Oranges | the mistake: the point in the wrong place | 18.5 × 2.3: Omar's 425.5 is off the number line far past the estimate of 40; the kid slides it to 42.55 |
| Try it Practice | the same, harder | 6.3 × 3.4 (ribbon), 3.2 × 0.04 (leading zero: 0.128), 4.8 × 0.6 (mango juice), 2.75 × 1.2 (3.300 = 3.3) |
| Your turn Free play | choose the numbers | price and amount from short lists; the same method |

Tests: `node --test pilots/labs/4-2-multiplying-decimals/lab.test.mjs` and
`LAB_FONT_CSS_FILE=<fonts css> python3 pilots/labs/4-2-multiplying-decimals/walk.py 390`.
