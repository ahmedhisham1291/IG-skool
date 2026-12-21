## Getting started

At 4:00, Karim's phone and his sister Nour's phone ping at the same
moment. His pings every $18$ minutes, hers every $24$ minutes. When
do they next ping together? By the end of this lesson you can answer
in one line (Example 4).

These questions recap Year 7. Try them before you read on.

1. List all the factors of $28$.
2. Write down the first five multiples of $7$.
3. Is $51$ a prime number? Explain how you know.
4. Find the highest common factor of $12$ and $20$.

**Answers**

1. $1, 2, 4, 7, 14, 28$
2. $7, 14, 21, 28, 35$
3. No. Its digits add up to $6$, so $3$ divides it:
   $51 = 3 \times 17$.
4. $4$

## Key words

- **Integer** — a whole number: positive, negative or zero.
- **Factor** — a whole number that divides another exactly,
  with no remainder.
- **Multiple** — the result of multiplying a number by
  $1, 2, 3, \ldots$
- **Prime number** — a whole number with exactly two
  factors: $1$ and itself.
- **Composite number** — a whole number greater than $1$
  that has more than two factors.
- **Prime factor** — a factor that is also a prime number.
- **Factor tree** — a diagram that splits a number into
  factor pairs until every branch ends in a prime.
- **Product of prime factors** — a number written as primes
  multiplied together, such as $12 = 2 \times 2 \times 3$.
- **Index** — the small raised number that says how many
  times a factor is multiplied: in $2^3$ the index is $3$.
  The plural is indices.
- **Index notation** — a short way to write repeated
  factors: $2 \times 2 \times 2 = 2^3$.
- **HCF** — highest common factor: the largest number that
  is a factor of each number.
- **LCM** — lowest common multiple: the smallest positive
  number that is a multiple of each number.

## The idea

### Step 1: factors come in pairs

When $a \times b = n$, both $a$ and $b$ are factors of $n$.
To find every factor of $40$, test $1, 2, 3, \ldots$ and
write each pair:

$1 \times 40, \quad 2 \times 20, \quad 4 \times 10, \quad 5 \times 8$

You can stop when the pairs meet in the middle.
So the factors of $40$ are $1, 2, 4, 5, 8, 10, 20, 40$.

Multiples go on for ever: $40, 80, 120, \ldots$

### Step 2: primes and composites

A prime has exactly two factors, so $2, 3, 5, 7, 11, 13$
are prime. A composite number has more than two factors,
like $9$ (factors $1, 3, 9$).

- $1$ is **not** prime: it has only one factor.
- $2$ is the only even prime. Every other even number
  has $2$ as a factor as well.

### Step 3: every number is built from primes

Primes are the building blocks of whole numbers.
Every whole number bigger than $1$ is either a prime or a
product of primes.
Every composite number can be written as a product of
primes in exactly one way (apart from the order).
Two different factor trees for the same number always end
in the same primes.

**Factor tree.** Split the number into any factor pair.
Never use $1$ as one of the pair: $1 \times 252$ gets you
nowhere. Keep splitting each composite branch. Stop when every
branch ends in a prime. Ring the primes.

![A factor tree for 252. 252 splits into 12 and 21, 12 into 3 and 4, 4 into 2 and 2, and 21 into 3 and 7. The ringed primes give 252 equals 2 squared times 3 squared times 7.](diagrams/factor-tree-252.png)

**Repeated division.** Divide by the smallest prime that
goes in. Keep going until you reach $1$.

![A division ladder for 540: dividing by 2, 2, 3, 3, 3 and 5 gives 270, 135, 45, 15, 5 and 1. The primes down the left give 540 equals 2 squared times 3 cubed times 5.](diagrams/repeated-division-540.png)

### Step 4: index notation

Group equal primes with a power:
$2 \times 2 \times 2 \times 3 \times 3 = 2^3 \times 3^2$.
Write the primes in order, smallest first.

### Step 5: HCF and LCM from prime factors

Write both numbers as products of primes.

- **HCF:** take the primes they **share**, each with the
  **lower** power.
- **LCM:** take **every** prime that appears, each with the
  **higher** power.

A **Venn diagram** makes this easy to see. Put the shared
primes in the overlap and the others outside it.

- HCF $=$ product of the primes in the overlap.
- LCM $=$ product of **all** the primes in the diagram.

![A Venn diagram for 126 and 210. The overlap holds 2, 3 and 7; 126 alone holds 3 and 210 alone holds 5. HCF is 2 times 3 times 7, which is 42; LCM is 3 times 2 times 3 times 7 times 5, which is 630.](diagrams/venn-126-210.png)

A useful check for two numbers $a$ and $b$:
$\text{HCF} \times \text{LCM} = a \times b$.

### Step 6: more with prime factors

- **Back to the number.** Multiply the primes out:
  $2^3 \times 7 = 8 \times 7 = 56$.
- **Products.** When you know the primes of two numbers,
  the primes of their product are all of them together.
  $12 = 2^2 \times 3$ and $35 = 5 \times 7$, so
  $12 \times 35 = 420 = 2^2 \times 3 \times 5 \times 7$.
- **Squares.** Squaring a number doubles every index.
  $14 = 2 \times 7$, so $14^2 = 196 = 2^2 \times 7^2$.
- **No shared primes.** When two numbers share no prime,
  their HCF is $1$ and their LCM is their product.
  $25 = 5^2$ and $36 = 2^2 \times 3^2$, so the HCF is $1$
  and the LCM is $25 \times 36 = 900$.
- **Two different primes.** Their HCF is always $1$ and
  their LCM is the two primes multiplied: for $13$ and
  $17$, HCF $= 1$ and LCM $= 221$.

### Step 7: which one do I need?

- Splitting things into the **largest equal groups**, or
  the **biggest square tile** that fits: use the **HCF**.
- Things that **repeat** until they happen together again
  (buses, lights, alarms), or the **smallest amount** that
  fits several pack sizes: use the **LCM**.

## Worked examples

### Example 1

**Question:** Omar's video game high score is $252$.
Write $252$ as a product of prime factors.
Use index notation.

**Method:** Use a factor tree: $252 = 12 \times 21$.
Then $12 = 3 \times 4 = 3 \times 2 \times 2$ and
$21 = 3 \times 7$.
So $252 = 2 \times 2 \times 3 \times 3 \times 7$.
Check: $4 \times 9 \times 7 = 252$.

**Answer:** $252 = 2^2 \times 3^2 \times 7$

### Example 2

**Question:** Write $540$ as a product of prime factors.

**Method:** Repeated division by primes:
$540 \div 2 = 270$, $270 \div 2 = 135$, $135 \div 3 = 45$,
$45 \div 3 = 15$, $15 \div 3 = 5$, $5 \div 5 = 1$.
The divisors are $2, 2, 3, 3, 3, 5$.

**Answer:** $540 = 2^2 \times 3^3 \times 5$

### Example 3

**Question:** Hana's family has $126$ chocolates and $210$
balloons for Eid gift bags. Find the HCF and the LCM of $126$
and $210$. How many identical bags can they make, with
nothing left over, and what goes in each bag?

**Method:** $126 = 2 \times 3^2 \times 7$ and
$210 = 2 \times 3 \times 5 \times 7$.
Shared primes (overlap): $2, 3, 7$.
Left only: one more $3$. Right only: $5$.
HCF $= 2 \times 3 \times 7 = 42$.
LCM $= 2 \times 3^2 \times 5 \times 7 = 630$.
Check: $42 \times 630 = 26\,460 = 126 \times 210$.
The most bags is the HCF. Each bag gets $126 \div 42 = 3$
chocolates and $210 \div 42 = 5$ balloons: the primes
outside the overlap.

**Answer:** HCF $= 42$, LCM $= 630$; $42$ bags, each with
$3$ chocolates and $5$ balloons.

### Example 4

**Question:** At 4:00, Karim's phone and Nour's phone ping
together. His pings every $18$ minutes, hers every $24$
minutes. When do they next ping together?

**Method:** They ping together at a common multiple of
$18$ and $24$; the next time is the LCM.
$18 = 2 \times 3^2$ and $24 = 2^3 \times 3$.
LCM $= 2^3 \times 3^2 = 72$ minutes.

![Two number lines of minutes after 4:00: multiples of 18 from 0 to 72 on top, multiples of 24 from 0 to 72 below. The first shared mark after 0 is 72, highlighted.](diagrams/lcm-phones-18-24.png)

**Answer:** $72$ minutes after 4:00, at 5:12.

### Example 5

**Question:** Coach Hany has $48$ footballs and $80$ cones.
He makes identical training kits with nothing left over.
What is the greatest number of kits? What is in each?

**Method:** The number of kits must divide $48$ and $80$,
so we want the HCF.
$48 = 2^4 \times 3$ and $80 = 2^4 \times 5$.
HCF $= 2^4 = 16$.
$48 \div 16 = 3$ and $80 \div 16 = 5$.

**Answer:** $16$ kits, each with $3$ footballs and $5$ cones.

## Common mistakes

1. **Calling $1$ a prime.** A prime needs exactly two
   different factors. $1$ has only one, so it is neither
   prime nor composite.
2. **Stopping a factor tree too early.** Writing
   $156 = 2 \times 2 \times 39$ is not finished: $39$ is
   not prime ($39 = 3 \times 13$). Every branch must end in
   a prime: $156 = 2^2 \times 3 \times 13$.
3. **Mixing up powers and products.** $2^3$ means
   $2 \times 2 \times 2 = 8$, not $2 \times 3 = 6$.
4. **Using the higher powers for the HCF.** The HCF must
   divide both numbers, so it can only use the lower power
   of each shared prime. Higher powers give the LCM. For
   $18$ and $24$, taking the higher powers gives $72$, which
   is bigger than $18$, so it cannot be a factor of $18$.
   The HCF is $2 \times 3 = 6$.
5. **Choosing the wrong one in a problem.** Equal groups
   or tiles need the HCF; things that line up again need
   the LCM. Ask: is the answer smaller or bigger than my
   numbers? The HCF is never bigger, the LCM never smaller.

## Check yourself

1. Write $84$ as a product of prime factors in index form.
2. $A = 2^3 \times 3 \times 5$ and $B = 2^2 \times 3^2 \times 7$.
   Find the HCF and the LCM of $A$ and $B$.
3. $16 = 2^4$. Write $16^2$ as a product of prime factors
   without working out $16^2$ first.
4. Find the HCF and the LCM of $11$ and $19$.
5. One light flashes every $8$ seconds and another every
   $14$ seconds. They flash together now. After how many
   seconds do they next flash together?

**Answers**

1. $84 = 2^2 \times 3 \times 7$
2. HCF $= 2^2 \times 3 = 12$;
   LCM $= 2^3 \times 3^2 \times 5 \times 7 = 2520$
3. $16^2 = 2^8$: squaring doubles the index.
4. HCF $= 1$ and LCM $= 11 \times 19 = 209$: they are two
   different primes.
5. $56$ seconds: the LCM of $8$ and $14$

## Summary

- A factor divides a number exactly; a multiple is in its
  times table.
- A prime has exactly two factors. $1$ is not prime, and
  $2$ is the only even prime.
- Every composite number is a product of primes in exactly
  one way. Find it
  with a factor tree or by repeated division.
- Use index notation for repeated primes: $360 = 2^3 \times 3^2 \times 5$.
- HCF: shared primes, lower powers. LCM: all primes,
  higher powers.
- In a Venn diagram, the overlap gives the HCF and the
  whole diagram gives the LCM.
- For two numbers, $\text{HCF} \times \text{LCM}$ equals
  their product.
- Equal groups and tiles use the HCF; events that repeat
  together use the LCM.
