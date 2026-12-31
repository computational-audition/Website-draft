// The list of papers with filters, on the homepage and on "Research using PsyNet".
// _ext/research_list.py writes the papers and menus into the page.

document.querySelectorAll('.papers').forEach((box) => {
  const form = box.querySelector('form');
  const tally = box.querySelector('.tally');
  const more = box.querySelector('.more');
  const papers = [...box.querySelectorAll('li')];
  const menus = [...form.querySelectorAll('select')];
  const few = Number(box.dataset.few) || Infinity;
  let open = false;

  for (const menu of menus) for (const option of menu.options) option.dataset.name = option.text;
  const has = (paper, menu, value) => !value || paper.dataset[menu.name].split(';').includes(value);
  const fits = (paper, except) => menus.every((menu) => menu === except || has(paper, menu, menu.value));

  const draw = () => {
    for (const menu of menus) {
      const left = papers.filter((paper) => fits(paper, menu));
      for (const option of [...menu.options].slice(1)) {
        const count = left.filter((paper) => has(paper, menu, option.value)).length;
        option.text = `${option.dataset.name} (${count})`;
        option.hidden = option.disabled = !count && !option.selected;
      }
      menu.parentElement.classList.toggle('on', Boolean(menu.value));
    }
    const hits = papers.filter((paper) => fits(paper));
    const many = hits.length > few + 3;
    const shown = many && !open ? hits.slice(0, few) : hits;
    for (const paper of papers) paper.hidden = !shown.includes(paper);
    tally.textContent = `${hits.length} ${hits.length === 1 ? 'paper' : 'papers'}`;
    if (menus.some((menu) => menu.value)) {
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.textContent = 'Clear filters';
      clear.onclick = () => {
        choose({});
        menus[0].focus();
      };
      tally.append(' ', clear);
    }
    more.hidden = !many;
    more.textContent = open ? 'Show fewer' : `Show all ${hits.length}`;
  };
  const choose = (values) => {
    for (const menu of menus) menu.value = values[menu.name] ?? '';
    open = false;
    draw();
  };

  form.onchange = () => {
    open = false;
    draw();
  };
  form.onsubmit = (event) => event.preventDefault();
  more.onclick = () => {
    open = !open;
    draw();
    if (!open) form.scrollIntoView({ block: 'center' });
  };
  form.hidden = false;
  draw();

  // research.html#research-rating shows the papers with the technique "rating".
  const technique = menus.find((menu) => menu.name === 'technique');
  const follow = () => {
    const tag = location.hash.replace('#research-', '');
    if ([...(technique?.options ?? [])].some((option) => option.value === tag)) choose({ technique: tag });
  };
  addEventListener('hashchange', follow);
  follow();
});
