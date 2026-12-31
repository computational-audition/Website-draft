/*
The pages under "Start here", with a sentence on what to look at. A page is a path
below new/ and old/, or "participants.html" for the pictures of the pages that
participants see (participants/). The list of all changed pages is in pages.js.
*/
export const PLACES = [
  {
    group: "Website",
    places: [
      ["index.html", "Homepage", "The first page that visitors see. Further down, you can walk around an island. Tell us what you understand about PsyNet after one minute, and what is missing."],
      ["introduction/applications.html", "What’s PsyNet for?", "Kinds of studies, each with a demo. Tell us which kind of study you miss."],
      ["introduction/what_its_like.html", "What’s it like to use PsyNet?", "The way from an idea to data. Compare it with how you work."],
      ["introduction/research.html", "Research using PsyNet", "Find your own papers. Check the title, the journal, the techniques and the discipline, and tell us which papers are missing."],
    ],
  },
  {
    group: "Documentation",
    places: [
      ["learn.html", "Learn", "The menu has three main parts: Learn, Build and Run. Look for something you often need and tell us where you expected it."],
      ["design/index.html", "Designing experiments", "Overview pages start with a drawing and link to everything below them."],
      ["design/timeline.html", "The timeline", "A page about an idea. Tell us whether the drawings say the same as the text."],
      ["design/groups.html", "Groups", "Another idea with a drawing: how participants meet and wait for each other."],
      ["code/trials/create_and_rate.html", "Create and rate", "A page with code. Tell us how well you can read it."],
      ["code/participants/creating_prescreening_tasks.html", "Creating pre-screening tasks", "Clips of demos play while the pointer is on them."],
      ["reference/api/modular_page.html", "Reference: ModularPage", "A long reference page. Tell us how quickly you find a parameter."],
      ["deploy/index.html", "Deploying experiments", "The start of the part about running studies."],
    ],
  },
  {
    group: "Demos",
    places: [["demos/index.html", "Demo catalog", "All demos with a picture. A clip plays while the pointer is on a card. Try the search and the filters."]],
  },
  {
    group: "Experiments",
    places: [["participants.html", "Pages that participants see", "Pictures of experiments that use PsyNet’s default look. Buttons are black, so that color belongs to the content. Tell us what you think of the small pictures on pages with only text, and of the highlight color."]],
  },
];
