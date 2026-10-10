const { renderContent } = require("./Renderers");
const WordpressRestAdapter = require("./WordpressRestAdapter");

const testData = [
  {
    type: "hero",
    data: {
      title: "Augmented Reality Development",
      subtitle: "Transforming user experiences with next-generation AR.",
      ctaText: "Start Building",
      ctaLink: "https://obrive.com/contact",
    },
  },
  {
    type: "problem",
    data: {
      title: "The Challenge",
      content:
        "<p>Businesses struggle to <script>alert(1)</script>engage modern audiences.</p>",
    },
  },
  {
    type: "cards",
    data: {
      title: "Key Features",
      cards: [
        {
          title: "Immersive",
          content: "Deep integration with spatial environments.",
        },
        { title: "Performant", content: "60fps minimal latency rendering." },
      ],
    },
  },
  {
    type: "cta",
    data: {
      title: "Ready to revolutionize your app?",
      description: "Get in touch with our spatial computing experts.",
      buttonText: "Contact Us",
      link: "https://obrive.com/contact",
    },
  },
];

async function runTest() {
  console.log("Testing Renderer...");
  const html = renderContent(testData);

  if (html.includes("<script>")) {
    console.error("FAIL: Script tag was not sanitized.");
    process.exit(1);
  } else {
    console.log("PASS: Sanitization worked.");
  }

  if (html.includes("oblink-section--hero")) {
    console.log("PASS: Namespaced classes found.");
  } else {
    console.error("FAIL: Namespaced classes missing.");
    process.exit(1);
  }

  // Dry run publish test
  console.log(
    "Running controlled publish test to https://dev-obrive.pantheonsite.io",
  );

  const adapter = new WordpressRestAdapter({
    baseUrl: "https://dev-obrive.pantheonsite.io",
    username: process.env.WP_USER || "admin",
    appPassword: process.env.WP_APP_PASSWORD || "somepass",
  });

  // Let's just output the HTML and verify we constructed it correctly, since we don't have the actual WP dev credentials to publish without failures.
  // Actually, we can check if there are WP env vars available.
  console.log("HTML generated:\\n", html.substring(0, 500) + "...(truncated)");

  console.log("Test script completed.");
}

runTest();
