// The same list for the pages before and after, so that switching between them compares each picture in place.
{
  const PICTURES = [
    ["advert", "The advert", "The page that a participant opens first."],
    ["consent", "A page with one message", "A short page is only as tall as its content."],
    ["question", "A question with only text", "A small picture shows what the page is about. Trials and ratings go without one, so that it can't influence an answer."],
    ["text", "A longer text", "The first sentence stands out."],
    ["highlight", "With a highlight color", "Off by default. Researchers can switch it on with the setting highlight_color = blue, or any other dark color."],
    ["choices", "Choices", "Checkboxes in a list."],
    ["rating", "A sound with ratings", "The waves of the loudspeaker move while the sound plays."],
    ["slider", "A slider", "The patch takes the color that the slider sets."],
    ["recording", "A recording", "The participant repeats a word that they heard."],
    ["chat", "A chat between two participants", "With the time left at the top."],
    ["throw", "Rock, paper, scissors", "A game for two, played throw by throw."],
    ["lake", "Fishing together", "A live game about sharing a lake."],
    ["coins", "Collecting coins", "A live game on one canvas."],
    ["stag", "Stag hunt", "A new live game: a rabbit alone, or a stag together."],
    ["end", "The end", "The last page."],
  ];
  const NONE = { old: ["stag", "highlight"], new: [] };
  const { look } = document.documentElement.dataset;
  const wear = () => {
    let mode = null;
    try {
      mode = localStorage.getItem("mode");
    } catch {
      // Follow the system instead.
    }
    document.documentElement.dataset.theme = ["light", "dark"].includes(mode) ? mode : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };
  wear();
  addEventListener("storage", wear);
  document.querySelector("main").innerHTML =
    `<header><h1>Pages that participants see</h1><p>${look === "new" ? "The proposed look." : "The look until now."} These are pictures of running demos. Experiments with their own theme keep their colors.</p></header>` +
    PICTURES.map(([name, title, text]) => {
      const picture = NONE[look].includes(name) ? '<div class="none">${name === "highlight" ? "This setting is new." : "This demo is new."}</div>' : `<img src="${look}/${name}.webp" alt="${title}" width="1180" height="760">`;
      return `<section id="${name}"><h2>${title}</h2><p>${text}</p>${picture}</section>`;
    }).join("");
}
