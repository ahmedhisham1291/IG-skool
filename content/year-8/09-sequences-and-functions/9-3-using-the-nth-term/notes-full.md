## Getting started

The bus for the school trip to Alexandria has $4$ seats in each row. The window seats on the left
are seats $1$, $5$, $9$, $13$, ... Is seat $38$ one of them? You could write the list until you
reach $38$ or pass it. In this lesson you learn a rule that answers at once, for any seat.

Warm up first.

1. Work out $4 \times 10 - 3$.
2. What is the next term of $12$, $17$, $22$, $27$, ...?
3. Solve $3n + 2 = 26$.

**Answers**

1. $37$ (so the left window seat in row $10$ is seat $37$: you will see why).
2. $32$: the terms go up by $5$.
3. $3n = 24$, so $n = 8$.

## Key words

- **Sequence** — a list of numbers in order, made by a rule.
- **Term** — one number in a sequence.
- **Position number** — where a term is in the sequence: $1$st, $2$nd, $3$rd, ... It is always a positive whole number, and we call it $n$.
- **Term-to-term rule** — how to get from one term to the next, such as "add $4$".
- **Position-to-term rule** — how to get a term from its position number, such as "term $= 4 \times$ position number $- 1$".
- **$n$th term** — the position-to-term rule written as an expression in $n$, such as $4n - 1$.
- **Linear sequence** — a sequence that goes up or down by the same amount each time.
- **Common difference** — the number added each time to get the next term of a linear sequence. It is negative when the terms go down: for $41$, $34$, $27$, ... it is $-7$.

## The idea

A term-to-term rule is slow when you want the $100$th term. A position-to-term rule works on the
position number itself, so you can find any term in one step.

### 1. From the position-to-term rule to the $n$th term

For $3$, $7$, $11$, $15$, ... each term is $4$ times its position number, minus $1$:

term $= 4 \times$ position number $- 1$

Replace the words "position number" with the letter $n$: $n$th term $= 4 \times n - 1$. We write
$4 \times n$ as $4n$, so the $n$th term is $4n - 1$.

![Positions 1, 2, 3, 4 and 10 each go through the rule times 4 then subtract 1, giving the terms 3, 7, 11, 15 and 39.](diagrams/position-to-term.png)

### 2. Using the $n$th term

To find a term, substitute its position number for $n$.

- $4n - 1$: the $1$st term is $4 \times 1 - 1 = 3$, the $10$th is $4 \times 10 - 1 = 39$, the $100$th is $4 \times 100 - 1 = 399$.
- $n - 6$ gives $-5$, $-4$, $-3$, ...: terms can be negative.
- $\frac{1}{3}n + 2$ gives $2\frac{1}{3}$, $2\frac{2}{3}$, $3$, ... (a third of $n$, then add $2$).
- $0.3n + 1.4$ gives $1.7$, $2$, $2.3$, ... and its $8$th term is $0.3 \times 8 + 1.4 = 3.8$.

### 3. Finding the $n$th term of a linear sequence

Take $8$, $11$, $14$, $17$, ... and draw a table of position numbers and terms.

1. Find the common difference: the terms go up by $3$.
2. Add a row for $3n$, the $3$ times table: $3$, $6$, $9$, $12$.
3. Compare: every term is $5$ more than $3n$.
4. So the $n$th term is $3n + 5$. Check: $3 \times 4 + 5 = 17$, the fourth term.

![The sequence 8, 11, 14, 17 goes up by 3. Under it 3n gives 3, 6, 9, 12. Each term is 5 more, so the nth term is 3n plus 5.](diagrams/nth-term-from-difference.png)

In short: $n$th term $=$ difference $\times n$ $+$ adjustment. The adjustment is the first term
minus the difference: $8 - 3 = 5$. It can be negative: for $1$, $8$, $15$, $22$, ... the
difference is $7$ and $1 - 7 = -6$, so the $n$th term is $7n - 6$.

If two terms are not next to each other, share their gap among the steps between them. The $3$rd
term is $17$ and the $7$th is $37$: four steps add $20$, so the difference is $20 \div 4 = 5$.

### 4. Fraction and decimal differences

The same table works when the difference is a fraction or a decimal.

- $2\frac{1}{2}$, $3\frac{1}{4}$, $4$, $4\frac{3}{4}$, ...: the difference is $\frac{3}{4}$, and $2\frac{1}{2} - \frac{3}{4} = 1\frac{3}{4}$, so the $n$th term is $\frac{3}{4}n + 1\frac{3}{4}$.
- $3.2$, $3.9$, $4.6$, $5.3$, ...: the difference is $0.7$, and $3.2 - 0.7 = 2.5$, so the $n$th term is $0.7n + 2.5$.

Always check with a term: $0.7 \times 4 + 2.5 = 5.3$.

### 5. Sequences that go down

When the terms go down, the common difference is negative. Take $31$, $27$, $23$, $19$, ...

1. The difference is $-4$, so compare with $-4n$: $-4$, $-8$, $-12$, $-16$.
2. Each term is $35$ more: $31 - (-4) = 35$.
3. The $n$th term is $-4n + 35$, usually written $35 - 4n$.

![The sequence 31, 27, 23, 19 goes down by 4. Under it negative 4n gives negative 4, negative 8, negative 12, negative 16. Each term is 35 more, so the nth term is 35 minus 4n.](diagrams/decreasing.png)

Terms of a decreasing sequence can become negative: the $10$th term of $35 - 4n$ is
$35 - 40 = -5$. Fractions work the same way: $6$, $5\frac{1}{2}$, $5$, $4\frac{1}{2}$, ... has
difference $-\frac{1}{2}$ and $6 - (-\frac{1}{2}) = 6\frac{1}{2}$, so the $n$th term is
$6\frac{1}{2} - \frac{1}{2}n$ (not $6 - \frac{1}{2}n$, which starts at $5\frac{1}{2}$).

You can sort $n$th terms at a glance by the number in front of $n$: $12 - 4n$ and
$1 - \frac{1}{4}n$ go down; $\frac{1}{4}n + 1$ and $4n + 12$ go up.

### 6. Why can't this be the $n$th term?

You can often see that an $n$th term is wrong without working it all out.

- $40$, $33$, $26$, ... cannot have $n$th term $7n + 33$: the terms go down, so the number in front of $n$ must be negative.
- $12$, $15$, $18$, ... cannot have $n$th term $3n + 7$: its first term would be $3 + 7 = 10$, not $12$.
- $4$, $9$, $14$, ... cannot have $n$th term $4n + 1$: the terms go up by $5$, so it must start with $5n$.

### 7. Is a number a term?

One way is to list the terms until you reach the number or pass it. That is slow for big
numbers. A quicker way is to set the $n$th term equal to the number and solve for $n$. A term has
a position $1$, $2$, $3$, ...: a **positive whole number**. If $n$ comes out as a fraction, as $0$
or as a negative number, the number is not a term.

- Is $65$ a term of $3n + 2$? $3n = 63$, so $n = 21$. Yes: it is the $21$st term.
- Is $90$ a term of $3n + 2$? $3n = 88$, so $n = 29.33...$ No: there is no position $29.33$.

![A number line from 56 to 95 with the terms of 3n plus 2 marked. 65 is term 21. 90 falls between 89, term 29, and 92, term 30, so it is not a term.](diagrams/is-it-a-term.png)

The same idea finds the first term above a number. For $3n + 2 > 100$: $3n > 98$, so
$n > 32.67$. The first whole position is $33$, and the term is $3 \times 33 + 2 = 101$.

### 8. Comparing terms of two sequences

To compare terms of two sequences, work out each one from its own $n$th term. The $15$th term of
$6n - 4$ is $6 \times 15 - 4 = 86$; the $9$th term of $9n + 12$ is $9 \times 9 + 12 = 93$. So the
second is greater, by $7$. To find where two sequences have the same term, set their $n$th terms
equal and solve (Example 7).

### 9. Sequences from patterns

In a pattern, the $n$th term counts the shapes in pattern number $n$. Pattern $n$ below is a
row of $n$ white tiles with a border of tiles all round.

![Patterns 1, 2 and 3: rows of 1, 2 and 3 white tiles, each with a border of shaded tiles all round, using 8, 10 and 12 border tiles, which is 2n plus 6.](diagrams/tile-pattern.png)

The border tiles are $8$, $10$, $12$, ...: difference $2$, and $8 - 2 = 6$, so the $n$th term is
$2n + 6$. The picture shows why: $n$ tiles on top, $n$ below, and $3$ at each end. Pattern $25$
needs $2 \times 25 + 6 = 56$ border tiles. To find which pattern uses $40$ border tiles, solve
$2n + 6 = 40$: $n = 17$.

## Worked examples

### Example 1

**Question:** The $n$th term of a sequence is $5n + 2$. Find the first three terms and the
$20$th term.

**Method:** Put $n = 1$, $2$, $3$ and $20$ into $5n + 2$:
$5 \times 1 + 2 = 7$, $5 \times 2 + 2 = 12$, $5 \times 3 + 2 = 17$, $5 \times 20 + 2 = 102$.

**Answer:** $7$, $12$, $17$, and the $20$th term is $102$.

### Example 2

**Question:** Find the $n$th term of $6$, $13$, $20$, $27$, ...

**Method:** The difference is $7$, so compare with $7n$: $7$, $14$, $21$, $28$. Each term is
$1$ less, so the adjustment is $6 - 7 = -1$. Check the $4$th term: $7 \times 4 - 1 = 27$.

**Answer:** $7n - 1$

### Example 3

**Question:** Is $146$ a term of the sequence with $n$th term $7n - 1$? Is $150$?

**Method:** $7n - 1 = 146$ gives $7n = 147$, so $n = 21$, a positive whole number.
$7n - 1 = 150$ gives $7n = 151$, so $n = 21.57...$, not a whole number.

**Answer:** $146$ is the $21$st term. $150$ is not a term.

### Example 4

**Question:** Find the $n$th term of $42$, $37$, $32$, $27$, ... and its $15$th term.

**Method:** The difference is $-5$, so compare with $-5n$: $-5$, $-10$, $-15$, $-20$. Each term
is $47$ more: $42 - (-5) = 47$. The $n$th term is $47 - 5n$. For $n = 15$:
$47 - 5 \times 15 = 47 - 75 = -28$.

**Answer:** $47 - 5n$, and the $15$th term is $-28$.

### Example 5

**Question:** Pattern $1$ of a fence uses $6$ sticks, pattern $2$ uses $11$ and pattern $3$
uses $16$. Find the $n$th term. Which pattern uses $76$ sticks?

**Method:** The difference is $5$ and $6 - 5 = 1$, so the $n$th term is $5n + 1$.
Solve $5n + 1 = 76$: $5n = 75$, so $n = 15$.

**Answer:** $5n + 1$ sticks; pattern $15$ uses $76$ sticks.

### Example 6

**Question:** Find the $n$th term of $1\frac{2}{3}$, $2\frac{1}{3}$, $3$, $3\frac{2}{3}$, ...

**Method:** The difference is $\frac{2}{3}$, so compare with $\frac{2}{3}n$: $\frac{2}{3}$,
$1\frac{1}{3}$, $2$, $2\frac{2}{3}$. Each term is $1$ more: $1\frac{2}{3} - \frac{2}{3} = 1$.
Check the $3$rd term: $\frac{2}{3} \times 3 + 1 = 3$.

**Answer:** $\frac{2}{3}n + 1$

### Example 7

**Question:** Sequence A has $n$th term $4n + 9$ and sequence B has $n$th term $6n - 3$. In
which position do they have the same term, and what is it?

**Method:** Set them equal: $4n + 9 = 6n - 3$. Take $4n$ from both sides: $9 = 2n - 3$.
Add $3$: $12 = 2n$, so $n = 6$. Check: $4 \times 6 + 9 = 33$ and $6 \times 6 - 3 = 33$.

**Answer:** Position $6$; both terms are $33$.

## Common mistakes

1. **Using the term-to-term rule as the $n$th term.** For $5$, $9$, $13$, ... "add $4$" is not
   $n + 4$ (that gives $5$, $6$, $7$). The difference goes in front of $n$: $4n + 1$.
2. **Using the first term as the adjustment.** For $5$, $9$, $13$, ... the $n$th term is not
   $4n + 5$. The adjustment is the first term minus the difference: $5 - 4 = 1$. The same slip
   with fractions turns $6$, $5\frac{1}{2}$, $5$, ... into $6 - \frac{1}{2}n$ instead of
   $6\frac{1}{2} - \frac{1}{2}n$.
3. **Losing the minus sign.** For $31$, $27$, $23$, ... the difference is $-4$, so the $n$th
   term has $-4n$ in it, not $4n$.
4. **Calling a number a term when $n$ is not a positive whole number.** If solving gives
   $n = 12.4$, $n = 0$ or $n = -2$, the number is not a term.
5. **Not checking.** Always test your $n$th term on one of the terms you were given.

## Check yourself

1. Find the $8$th term of $9n - 4$.
2. Find the $n$th term of $3$, $10$, $17$, $24$, ...
3. Is $58$ a term of $4n + 2$?
4. Find the $n$th term of $50$, $44$, $38$, $32$, ...
5. Find the $n$th term of $1.5$, $1.8$, $2.1$, $2.4$, ...

**Answers**

1. $9 \times 8 - 4 = 68$
2. Difference $7$, adjustment $3 - 7 = -4$: $7n - 4$.
3. $4n = 56$, so $n = 14$: yes, the $14$th term.
4. Difference $-6$, adjustment $50 - (-6) = 56$: $56 - 6n$.
5. Difference $0.3$, adjustment $1.5 - 0.3 = 1.2$: $0.3n + 1.2$.

## Summary

- A position-to-term rule gives any term straight from its position number. Written with $n$ it
  is the $n$th term, such as $4n - 1$.
- To find a term, substitute its position number for $n$.
- Linear $n$th term $=$ difference $\times n$ $+$ (first term $-$ difference); the difference can
  be a fraction or a decimal.
- Going down: the difference is negative, such as $35 - 4n$.
- A number is a term only if solving "$n$th term $=$ number" gives a positive whole number $n$.
- In a pattern, the $n$th term counts the shapes in pattern $n$.
- Sequences whose differences change, such as $n^2 + 1$, come in part 2.
