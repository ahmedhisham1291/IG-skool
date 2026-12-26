# Narration: Statistics for grouped data (L9-15.4a, rich look)

The captions are the narrator’s words, timed by the recorded take (`lib/voice.js`, from its word times). One ElevenLabs take, voice "IG Skoool", model eleven_v4, generation n6AywI4Fvi9RGRkA91dy, used untouched: silence only at scene joins and the 5-second pause. Kids: `Cast.choose(276, 3)` = Hana, Mohamed, Nadeen. Every number is worked out in `lib/data.js` (the page stops if one differs); `node video-rich/check-numbers.mjs` prints them.

## Scene 1: Hook: how late is the bus, on average? (30.1 s)

Ten past seven, and the school bus is late. Again. Mohamed says it is always late. Hana asks the useful question: how late, on average? Nadeen has kept a log for twenty mornings. But she only counted the mornings in groups: zero to under four minutes late, four to under eight, and so on. So the single values are gone. Nobody can work out the exact mean. But we can work out a good estimate.

## Scene 2: The idea: modal class, median class and range (64.2 s)

Here is Nadeen's table: the delay in minutes, and the frequency, which is how many mornings. Zero to under four: three mornings. Four to under eight: eight. Eight to under twelve: five. Twelve to under sixteen: four. First, the mode. The modal class interval is the class with the greatest frequency. The greatest frequency is eight, so the modal class is four to under eight minutes. Next, the median. There are twenty values, so the median is halfway between the tenth and the eleventh. Keep a running total. After the first class, three. Add eight, and after the second class, eleven. So the tenth and the eleventh are both in the second class. The median is in the class four to under eight. Now the range. The highest possible value is sixteen, the end of the last class. The lowest possible value is zero, the start of the first. Sixteen minus zero is sixteen minutes. That is an estimate of the range.

## Scene 3: Worked example (exam level): an estimate of the mean (59.9 s)

Now the big one, at exam level. Work out an estimate of the mean. We do not know the single values. So we take every value to be in the middle of its class. That middle is the midpoint. Add the two ends of the class, then halve. Zero plus four is four, and half of that is two. The next midpoints are six, ten and fourteen. Now multiply each midpoint by its frequency. Two times three is six. Six times eight is forty-eight. Ten times five is fifty. Fourteen times four is fifty-six. Add them up: one hundred and sixty. That is an estimate of all the delays together. Now divide by the total frequency, twenty mornings. One hundred and sixty divided by twenty is eight. The estimate of the mean is eight minutes. Why only an estimate? Because we used the midpoints in place of the single values, and we do not know those.

## Scene 4: With me: the new route, with decimal midpoints (59.2 s)

Your go, with me. The school tries a new route, and Nadeen logs twenty-five more mornings. Zero to under five: eleven. Five to under ten: eight. Ten to under fifteen: four. Fifteen to under twenty: two. The modal class? The greatest frequency is eleven, so it is zero to under five. The median? With twenty-five values, the middle one is the thirteenth. The running totals are eleven, then nineteen. So the thirteenth value is in the second class, five to under ten. Now the midpoints. Zero plus five, halved, is two point five. Then seven point five, twelve point five, and seventeen point five. A midpoint does not have to be a whole number. Multiply each one by its frequency, and add. The total is one hundred and seventy-two point five. Divide by twenty-five, and the estimate of the mean is six point nine minutes.

## Scene 5: Three common mistakes (46.6 s)

Mohamed does the first table his way, with three common mistakes. Mistake one: he uses the start of each class. Zero, four, eight, twelve. His mean comes out as six. The start is the smallest possible value in the class, so his estimate is too small. Use the midpoints. Mistake two: he divides by four, because there are four classes. One hundred and sixty divided by four is forty minutes. But the bus was never even sixteen minutes late. The total belongs to all twenty mornings, so divide by twenty. Mistake three: he says the modal class is the last one, because it has the largest values. Mode means most common. Look for the greatest frequency.

## Scene 6: Your turn, exam style [6 marks] (62.3 s)

Your turn. This one is exam style. The table shows the times, in seconds, that twenty swimmers took to swim fifty metres. Part a: write the modal class interval, and the class interval where the median lies. Two marks. Part b: work out an estimate of the range. One mark. Part c: work out an estimate of the mean. Three marks. Pause the video now, and work it out. Ready? Part a. The greatest frequency is nine, so the modal class is forty to under fifty. The running totals are three, then twelve. So the median is in that class too. Part b. Seventy minus thirty is forty seconds. Part c. The midpoints are thirty-five, forty-five, fifty-five and sixty-five. Multiply each by its frequency, and add: nine hundred and eighty. Divide by twenty. The estimate of the mean is forty-nine seconds.

## Scene 7: Summary and payoff (40.8 s)

To sum up. With grouped data, there are four things to know. One: the modal class has the greatest frequency. Two: the median is in the class that holds the middle value. Three: for the range, take the highest possible value minus the lowest possible value. Four: for the mean, multiply each midpoint by its frequency, add them up, and divide by the total frequency. And the new route? The estimated mean went from eight minutes down to six point nine. On average, the bus is about one minute less late. Mohamed says he can now sleep one minute longer. Nadeen starts a new log. This one is for Mohamed.
