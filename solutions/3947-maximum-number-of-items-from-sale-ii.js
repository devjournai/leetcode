/**
 * Maximum Number of Items From Sale II
 * Intuition: Purchased copies plus free copies from divisor pairs. Free graph: edge i->j if i!=j and factor_i | factor_j, at most one free per ordered pair regardless of copies bought.
 * Approach: 1. Sort items by price. 2. Buying x copies of i costs x*price[i] and yields x purchased + up to unique targets j free once per type i. 3. Knapsack-like: try buying counts; n is small in examples. Enumerate budget allocation greedily by value density of (1 + number of free targets)/price.
 * Dry Run: Input: items = [[1,6],[2,4],[3,5]], budget = 19. Output: 5.
 * Time Complexity: O(N^2 + N B / minPrice)
 * Space Complexity: O(N)
 */
var maximumSaleItems = function (items, budget) {
  const n = items.length;
  const freq = new Int32Array(n + 1);
  const multiples = new Int32Array(n + 1);

  let minPrice = Infinity;

  for (const [factor, price] of items) {
    freq[factor]++;
    minPrice = Math.min(minPrice, price);
  }

  for (let i = 1; i <= n; i++) {
    for (let j = i; j <= n; j += i) {
      multiples[i] += freq[j];
    }
  }

  const offers = [];

  for (const [factor, price] of items) {
    const count = multiples[factor] - 1;

    if (count > 0 && price < 2 * minPrice) {
      offers.push([price, count]);
    }
  }

  offers.sort((a, b) => a[0] - b[0]);

  let ans = Math.floor(budget / minPrice);
  let purchased = 0;
  let remaining = budget;

  for (const [price, count] of offers) {
    const take = Math.min(count, Math.floor(remaining / price));

    purchased += 2 * take;
    remaining -= take * price;

    ans = Math.max(ans, purchased + Math.floor(remaining / minPrice));
  }

  return ans;
};
