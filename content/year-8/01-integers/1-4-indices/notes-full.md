## Getting started

Karma's cat video has $10$ views after one hour, and the number of views is multiplied by $10$
every hour. After $6$ hours it has $10^6 = 1\,000\,000$ views. Her brother Khaled says a hundred
million views will take $600$ hours. Powers show that it takes only $8$ hours ($10^8$ views).

Warm up with these before you start.

1. Work out $4 \times 4 \times 4$.
2. Work out $5^2$ and $2^3$.
3. Work out $(-3) \times (-3)$.
4. Work out $(-2) \times (-2) \times (-2)$.

**Answers**

1. $64$
2. $5^2 = 25$ and $2^3 = 8$
3. $9$
4. $-8$

## Key words

- **Power** — a number written with an index, such as $2^5$, which means five $2$s multiplied together.
- **Base** — the number that is multiplied, the $2$ in $2^5$.
- **Index** (plural **indices**) — the small raised number.
  It counts how many times the base is a factor.
- **Index form** — a repeated product written as a power.
- **Simplify** — write an expression in its shortest form.
- **Zero index** — a power with index $0$, such as $7^0$.
- **Generalise** — use a set of results to find a general rule, such as $a^m \times a^n = a^{m+n}$.

## The idea

### 1. What a power means

Writing $3 \times 3 \times 3 \times 3$ takes a long time.
We count the threes and write the count up high: $3^4$.

![The power 3 to the 4 with the base 3 and the index 4 labelled. Below, 3 to the 4 is written as 3 times 3 times 3 times 3, which is 81.](diagrams/index-notation.png)

- The **base** is $3$: the number being multiplied.
- The **index** is $4$: how many threes are multiplied.
- We read $3^4$ as "3 to the power 4".
- Any number on its own has index $1$: $a = a^1$.

### 2. Multiplying powers of the same base

Write each power out as its factors and count them.

$$a^3 \times a^2 = (a \times a \times a) \times (a \times a) = a^5$$

![Three a blocks and two a blocks join into one row of five a blocks, showing a cubed times a squared equals a to the 5.](diagrams/multiply-law.png)

Three factors and two more make five factors.
So when the bases are the same, we **add the indices**:

$$a^m \times a^n = a^{m+n}$$

### 3. Dividing powers of the same base

Write the division as a fraction.
Each $a$ on the bottom cancels one $a$ on the top.

$$a^5 \div a^2 = \frac{a \times a \times a \times a \times a}{a \times a} = a^3$$

![A fraction with five a blocks on top and two a blocks below. Two pairs are crossed out, leaving three a blocks, so a to the 5 divided by a squared equals a cubed.](diagrams/divide-law.png)

Two factors cancel, so three are left.
When the bases are the same, we **subtract the indices**:

$$a^m \div a^n = a^{m-n}$$

### 4. The zero index

What happens when we divide a power by itself?

- Any number divided by itself is $1$, so $5^3 \div 5^3 = 1$.
- The division law gives $5^3 \div 5^3 = 5^{3-3} = 5^0$.

Both answers are right, so $5^0 = 1$.

A pattern shows the same thing. Each step down the
list divides by $2$ and takes $1$ off the index.

![A list of powers of 2: 2 to the 4 is 16, 2 cubed is 8, 2 squared is 4, 2 to the 1 is 2 and 2 to the 0 is 1. An arrow labelled divide by 2 joins each row to the next.](diagrams/zero-pattern.png)

For any number $a$ that is not zero:

$$a^0 = 1$$

### 5. A power of a power

$(6^3)^2$ means $6^3 \times 6^3$: three sixes and three more, so $6^6$.
Each of the $2$ copies holds $3$ factors, so **multiply the indices**:

$$(a^m)^n = a^{m \times n}$$

Swapping the two indices gives the same power: $(5^2)^4 = 5^8$ and $(5^4)^2 = 5^8$.
Do not mix this up with multiplying: $a^3 \times a^4 = a^7$, but $(a^3)^4 = a^{12}$.

A power of a product works the same way. $14 = 2 \times 7$, so
$14^2 = 14 \times 14 = 2 \times 7 \times 2 \times 7 = 2^2 \times 7^2$, and $14^3 = 2^3 \times 7^3$.

### 6. Generalising and using facts

The laws come from counting factors, so they work for every positive integer base:

- $a^m \times a^n = a^{m+n}$
- $a^m \div a^n = a^{m-n}$
- $(a^m)^n = a^{m \times n}$
- $a^0 = 1$

A fact gives the next power quickly: $2^{10} = 1024$, so $2^{11} = 2 \times 1024 = 2048$.
Powers of $10$ name big numbers: a million is $10^6$, and a hundred million is
$10^2 \times 10^6 = 10^8$.
A missing index comes from the laws: $4^9 \div 4^{?} = 4^2$ needs $9 - ? = 2$, so $? = 7$.

Swapping the base and the index usually changes the value:
$2^4 = 4^2 = 16$, but $2^3 = 8$ and $3^2 = 9$.

### 7. Powers of negative numbers

Use brackets: $(-2)^3$ means $(-2) \times (-2) \times (-2)$.

![Powers of negative 2 from index 1 to index 4: negative 2, 4, negative 8 and 16. Odd indices give negative answers and even indices give positive answers.](diagrams/negative-powers.png)

- Two negative factors make a positive.
- An **even** index gives a **positive** answer.
- An **odd** index gives a **negative** answer.
- Watch the brackets: $(-3)^2 = 9$, but $-3^2 = -(3^2) = -9$.

### 8. Numbers in front of letters (extra)

In $3a^4 \times 2a^3$, multiply the numbers and add the indices:

$$3a^4 \times 2a^3 = 6a^7$$

For division, divide the numbers and subtract the indices:

$$12b^6 \div 4b^2 = 3b^4$$

The laws only work when the **bases are the same**.
$2^3 \times 5^2$ cannot be written as one power.

## Worked examples

### Example 1

**Question:** Write $6 \times 6 \times 6 \times 6$ in index form.
Then work out its value.

**Method:** There are four sixes, so the base is $6$
and the index is $4$.
$6 \times 6 = 36$, $36 \times 6 = 216$, $216 \times 6 = 1296$.

**Answer:** $6^4 = 1296$

### Example 2

**Question:** Simplify (a) $4^3 \times 4^5$ (b) $x^6 \times x^4 \times x$

**Method:** The bases are the same, so add the indices.

- (a) $3 + 5 = 8$
- (b) $x$ is $x^1$, so $6 + 4 + 1 = 11$

**Answer:** (a) $4^8$ (b) $x^{11}$

### Example 3

**Question:** Simplify (a) $9^7 \div 9^3$ (b) $3a^5 \times 4a^2$
(c) $20b^8 \div 5b^3$

**Method:**

- (a) Subtract the indices: $7 - 3 = 4$.
- (b) Multiply the numbers: $3 \times 4 = 12$.
  Add the indices: $5 + 2 = 7$.
- (c) Divide the numbers: $20 \div 5 = 4$.
  Subtract the indices: $8 - 3 = 5$.

**Answer:** (a) $9^4$ (b) $12a^7$ (c) $4b^5$

### Example 4

**Question:** A bakery in Tanta packs kahk for Eid.
There are 4 kahk in a bag, 4 bags in a box and 4 boxes
in a carton.
(a) How many kahk are in one carton? Give a power of 4
and its value.
(b) The bakery bakes $4^7$ kahk. How many cartons
does it fill?

**Method:**

- (a) One carton holds $4 \times 4 \times 4 = 4^3 = 64$ kahk.
- (b) Cartons $= 4^7 \div 4^3 = 4^{7-3} = 4^4$.
  $4^4 = 4 \times 4 \times 4 \times 4 = 256$.

**Answer:** (a) $4^3 = 64$ kahk (b) $4^4 = 256$ cartons

### Example 5

**Question:** (a) Work out $6^4 \div 6^4$ in two ways.
(b) Work out $2^0 + 2^1 + 2^2$.

**Method:**

- (a) A number divided by itself is $1$.
  The law gives $6^{4-4} = 6^0$. So $6^0 = 1$.
- (b) $2^0 + 2^1 + 2^2 = 1 + 2 + 4$.

**Answer:** (a) $1$ (b) $7$

### Example 6

**Question:** Work out (a) $(-3)^4$ (b) $(-2)^5$ (c) $-3^4$

**Method:**

- (a) Four negative factors make two positive pairs:
  $9 \times 9 = 81$.
- (b) Five negative factors: the index is odd, so the
  answer is negative. $2^5 = 32$, so the answer is $-32$.
- (c) There are no brackets, so the index belongs to
  the $3$ only: $-(3^4) = -81$.

**Answer:** (a) $81$ (b) $-32$ (c) $-81$

### Example 7

**Question:** Write as a single power: (a) $(3^4)^5$ (b) $(y^2)^6$ (c) $(8^3)^2 \div 8^4$

**Method:**

- (a) Multiply the indices: $4 \times 5 = 20$.
- (b) $2 \times 6 = 12$.
- (c) $(8^3)^2 = 8^6$, then $8^6 \div 8^4 = 8^{6-4}$.

**Answer:** (a) $3^{20}$ (b) $y^{12}$ (c) $8^2$

### Example 8

**Question:** (a) $3^7 = 2187$. Use this to find $3^8$.
(b) $35 = 5 \times 7$. Write $35^3$ as a product of prime factors in index form.

**Method:**

- (a) $3^8 = 3^7 \times 3 = 2187 \times 3$.
- (b) $35^3 = (5 \times 7)^3 = 5^3 \times 7^3$.

**Answer:** (a) $6561$ (b) $5^3 \times 7^3$

## Common mistakes

1. **$2^5 = 10$.** This multiplies the base by the index.
   $2^5$ means $2 \times 2 \times 2 \times 2 \times 2 = 32$.
2. **$3^2 \times 3^4 = 9^6$.** This multiplies the bases.
   The base stays the same: $3^2 \times 3^4 = 3^6$.
3. **$a^3 \times a^4 = a^{12}$.** This multiplies the indices.
   Count the factors: three and four make seven, so $a^7$.
4. **$2^3 \times 5^2 = 10^5$.** The bases are different,
   so the laws do not apply. $2^3 \times 5^2 = 8 \times 25 = 200$,
   but $10^5 = 100\,000$.
5. **$(a^3)^4 = a^7$.** For a power of a power, multiply the indices: $a^{12}$.
6. **$a^0 = 0$.** No factors does not mean zero.
   $a^3 \div a^3 = 1$ and also $a^0$, so $a^0 = 1$.

## Check yourself

1. Simplify $m^3 \times m^8$.
2. Simplify $10^9 \div 10^5$, then work out its value.
3. Work out $(-1)^7 + 8^0$.
4. Write $(7^2)^5$ as a single power of $7$.

**Answers**

1. $m^{11}$
2. $10^4 = 10\,000$
3. $-1 + 1 = 0$
4. $7^{10}$

## Summary

- $a^n$ means $n$ factors of $a$ multiplied together.
- In $a^n$, $a$ is the base and $n$ is the index.
- Multiplying the same base: add the indices, $a^m \times a^n = a^{m+n}$.
- Dividing the same base: subtract the indices, $a^m \div a^n = a^{m-n}$.
- Any positive integer to the power $0$ is $1$ (in fact any number except zero).
- A power of a power: multiply the indices, $(a^m)^n = a^{m \times n}$.
- A negative base with an even index gives a positive answer;
  with an odd index it gives a negative answer.
- With numbers in front, multiply or divide the numbers,
  then use the index laws on the letters.
- The laws only work when the bases are the same.
