# Narration: Lists and tree diagrams (L8-13.1c, rich look, Year 8 tone)

The captions are the narrator’s words, timed by the recorded take (`lib/voice.js`, from its word times). One ElevenLabs take, voice "IG Skoool", model eleven_v4, generation SUUvCTLh2HK9ngr7NwWE, used untouched: silence only at scene joins and the 5-second pause. Kids: `Cast.choose(178, 3)` = Noha, Mahmoud and Ahmed. Every number is worked out in `lib/data.js` (the page stops if one differs); `node video-rich/check-numbers.mjs` prints them.

## Scene 1: Hook: the forgotten bike lock (35.7 s)

This is Noha. She rode her bike to the sports club, and she locked it. Now training is over, and she wants to go home. But she has forgotten the code! She remembers the three digits. One, seven and eight. Each digit is used once. But in which order? Ahmed says, just try anything. Noha tries one. Then another. Then she tries the first one again. Stop, says Mahmoud. How many codes are there? And how do we know that we have them all? Today we find out.

## Scene 2: The idea: a list in order (56.8 s)

The trick is to make a list, in order. Not any codes that come into your head. Start with one in first place. What is left? Seven and eight. So we have one, seven, eight. And one, eight, seven. Nothing else can start with one. Now put seven first. Seven, one, eight. And seven, eight, one. Now put eight first. Eight, one, seven. And eight, seven, one. Is anything missing? No. Every digit had its turn in first place. So there are six codes. If Noha chooses one at random, all six are equally likely. So the probability that her first try is right is one sixth. What is the probability that the code is an even number? It must end in eight. One, seven, eight. And seven, one, eight. Two codes out of six. That is one third.

## Scene 3: A tree diagram for two throws (59.5 s)

There is another way to find every outcome. We draw paths that divide. It is called a tree diagram. Ahmed throws a fair coin two times. Start here. The first throw can be heads or tails. So we draw two branches. H for heads, and T for tails. Now the second throw. After heads, it can be heads or tails again. Two more branches. After tails, the same. Two more. Now follow every path to its end. Heads, heads. Heads, tails. Tails, heads. Tails, tails. Four paths, so four outcomes. The coin is fair, so they are equally likely. What is the probability of two heads? One path out of four. One quarter. What is the probability of one head and one tail? Look for the paths. Heads, tails. And tails, heads. Two paths out of four. That is a half.

## Scene 4: Three coins (45.8 s)

Let's do one together. This time, three coins. Take the same tree, and let every path divide once more. Two paths, then four, then eight. So there are eight outcomes. What is the probability of three heads? Only one path has heads all the way. So it is one eighth. What is the probability of exactly two heads? That means two, and not three. Follow the paths. Heads, heads, tails. Heads, tails, heads. Tails, heads, heads. Three paths out of eight. Three eighths. And the probability that we do not get three heads? Lift that one path out. One take away one eighth is seven eighths.

## Scene 5: Can the same thing come again? (67.7 s)

Before you draw, ask one question. Can the same thing come again? The juice stand has three juices. Mango, guava and lemon. Ahmed closes his eyes and points to one. Tomorrow he does it again. Can mango come again? Yes. So every path divides into three, and then three again. Three times three is nine outcomes. What is the probability of lemon at least once? At least once means one time, or two times. Mango, lemon. Guava, lemon. Lemon, mango. Lemon, guava. And lemon, lemon. Five paths out of nine. Five ninths. Now Noha has four cards. Two, three, five and nine. She takes one card, keeps it, and takes another. Say she takes the five first. Can the five come again? No. It is already in her hand. So first there are four branches. Then only three. Four times three is twelve outcomes. Same kind of tree, but one branch fewer.

## Scene 6: Common mistake (37.7 s)

Watch out for this one. Noha throws two coins. She says there are three results. Two heads, two tails, or one of each. So each one is one third. Mahmoud does not argue. He shows her the tree. Follow the paths, Noha. Two heads is one path. Two tails is one path. But one of each is two paths. Heads, tails. And tails, heads. So there are four outcomes, not three. One of each is two out of four. A half, not a third. Count the paths, not the kinds of result.

## Scene 7: Exam practice (83.0 s)

Now an exam question. A team has four number stickers for its shirts. One, four, seven and eight. The coach takes two stickers at random, and puts them on a shirt, one after the other. They make a two-digit number. Part A. List all the numbers. Part B. Find the probability that the number is even. Part C. Find the probability that the number is more than eighty. Part D. A lock has three wheels. Each wheel has only the digits five and six. How many codes are possible? Pause the video now, and work it out. Ready? Part A. Put each sticker first in turn. Fourteen, seventeen, eighteen. Forty-one, forty-seven, forty-eight. Seventy-one, seventy-four, seventy-eight. Eighty-one, eighty-four, eighty-seven. Twelve numbers. Part B. Even numbers here end in four or eight. Fourteen, eighteen, forty-eight, seventy-four, seventy-eight, eighty-four. Six out of twelve is a half. Part C. Eighty-one, eighty-four and eighty-seven. Three out of twelve is one quarter. Part D. On a lock like this, a digit can come again. So two, times two, times two. Eight codes.

## Scene 8: Summary (38.7 s)

Let's sum up. To find every outcome, make a list in order, or draw a tree diagram. Give each one its turn in first place. Ask, can the same thing come again? Then count the paths you want, out of all the paths. Now Noha tries the codes, in order. The first one. No. The second. No. Third, fourth, fifth. No! There is only one left. Eight, seven, one. Click! It opens. Six codes, and it was the last one. Of course it was, says Ahmed.
