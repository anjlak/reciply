// SAMPLE DATA: fictional posts and cooks, for trying the app without an export.
(function (root) {
  const u = (id) => "https://www.instagram.com/reel/" + id + "/";
  const mark = (p) => (p.real ? p : { ...p, sample: true });
  const SAMPLE_POSTS = [
    { url: u("SAMPLE0001"), owner: "sample.cook.sam", name: "Sample Sam", savedAt: "Sample",
      caption: "Lemon butter salmon, 15 minutes!\n\nIngredients:\n2 salmon fillets\n" +
        "2 tbsp butter\n1 lemon, juiced\n2 cloves garlic\n\nMethod:\nSear salmon 4 minutes " +
        "each side. Stir in butter, garlic and lemon, then spoon over the fish." },
    { url: u("SAMPLE0002"), owner: "sample.pasta.pat", name: "Sample Pat", savedAt: "Sample",
      caption: "Spicy salmon crispy rice. Comment \"recipe\" and I will send you the link!" },
    { url: u("SAMPLE0003"), owner: "sample.bakes.bo", name: "Sample Bo", savedAt: "Sample",
      caption: "Ingredients: 3 eggs, 1 cup flour, 1 tsp baking powder, 2 ripe bananas.\n" +
        "Method: Mash bananas, stir everything together and bake at 180C for 25 minutes." },
    { url: u("SAMPLE0004"), owner: "sample.bowls.bea", name: "Sample Bea", savedAt: "Sample",
      caption: "Chickpea tomato curry\n\nIngredients: 1 tin chickpeas, 2 tomatoes, 1 onion, " +
        "2 tsp curry powder, 1 cup coconut milk.\nSimmer everything for 20 minutes." },
    { url: u("De_x6PNS_bm"), owner: "sakarasaathamum_vadakarium", name: "Real public reel",
      savedAt: "Real reel", real: true,
      caption: "Tomato rasam, a quick recipe\n\nIngredients: 4 tomatoes, 1 tbsp pepper, " +
        "1 tbsp cumin, 5 garlic cloves, 2 inch ginger, 1 tbsp oil, 1 tsp mustard, " +
        "1 tsp turmeric.\n" +
        "Method: boil the tomatoes 5 minutes, make a coarse paste, then temper and simmer.\n\n" +
        "(Short summary. This is a real public reel, so the video plays.)" },
    { url: u("SAMPLE0006"), owner: "sample.sweets.sia", name: "Sample Sia", savedAt: "Sample",
      caption: "Molten chocolate cakes\n\nIngredients: 100g dark chocolate, 100g butter, 2 eggs, " +
        "50g sugar, 2 tbsp flour.\nMethod: melt, whisk, bake 10 minutes at 200C." },
    { url: u("SAMPLE0007"), owner: "sample.sweets.dev", name: "Sample Dev", savedAt: "Sample",
      caption: "No-churn mango ice cream. 2 cups cream, 1 tin condensed milk, 2 mangoes. " +
        "Whip, fold, freeze overnight." },
    { url: u("SAMPLE0005"), owner: "sample.travel.tia", name: "Sample Tia", savedAt: "Sample",
      caption: "Our trip to the coast. Best sunsets ever." },
  ].map(mark);
  const api = { SAMPLE_POSTS };
  if (typeof module !== "undefined") module.exports = api;
  else root.RR = Object.assign(root.RR || {}, api);
})(typeof self !== "undefined" ? self : globalThis);
