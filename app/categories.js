// Groups of related words, so searching "desserts" also finds cake, kulfi, brownies and so on.
// Keys are singular. Phrases (with a space) are matched as written.
(function (root) {
  const GROUPS = [
    [["dessert", "sweet", "treat", "pudding"],
      "dessert, cake, cupcake, cookie, brownie, chocolate, pudding, ice cream, gelato, sorbet, " +
      "kulfi, tart, pie, mousse, custard, cheesecake, tiramisu, halwa, kheer, payasam, " +
      "gulab jamun, laddu, ladoo, barfi, jalebi, rasmalai, panna cotta, truffle, fudge, " +
      "caramel, brulee, donut, doughnut, souffle, macaron, pastry, parfait, trifle, " +
      "sundae, mochi, baklava, churro, flan, cobbler, shortbread, lava"],
    [["breakfast", "brunch"],
      "breakfast, brunch, egg, omelette, omelet, pancake, waffle, oats, oatmeal, porridge, " +
      "granola, toast, paratha, dosa, idli, upma, poha, muesli, crepe, bagel, cereal"],
    [["snack", "starter", "appetiser", "appetizer"],
      "snack, starter, chips, fries, popcorn, nachos, dip, hummus, samosa, pakora, pakoda, " +
      "tikki, cutlet, wings, bites, bruschetta, sandwich, toastie, croquette"],
    [["soup"], "soup, stew, broth, rasam, chowder, bisque, ramen"],
    [["salad"], "salad, slaw, greens, lettuce, cucumber, avocado, spinach, bowl"],
    [["curry"], "curry, masala, dal, dhal, sabzi, korma, tikka, paneer, gravy, sambar, kurma"],
    [["pasta", "noodle"],
      "pasta, spaghetti, penne, lasagne, lasagna, macaroni, noodle, ramen, gnocchi, fettuccine, " +
      "carbonara, linguine"],
    [["drink", "beverage"],
      "drink, smoothie, juice, shake, milkshake, latte, tea, coffee, cocktail, mocktail, lassi, " +
      "lemonade, matcha, chai"],
    [["seafood", "fish"],
      "seafood, fish, salmon, prawn, shrimp, tuna, cod, crab, lobster, squid, mackerel, sardine"],
    [["meat"],
      "meat, chicken, beef, lamb, mutton, pork, turkey, mince, steak, sausage, bacon, ham"],
  ];

  function groupFor(term) {
    const found = GROUPS.find(([keys]) => keys.includes(term));
    return found ? found[1].split(",").map((word) => word.trim()) : null;
  }

  const api = { groupFor };
  if (typeof module !== "undefined") module.exports = api;
  else root.RR = Object.assign(root.RR || {}, api);
})(typeof self !== "undefined" ? self : globalThis);
