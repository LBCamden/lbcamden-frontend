import "../src/lbcamden/all.scss"

import * as govuk from 'govuk-frontend'
import * as lbcamden from "../src/lbcamden/all"

document.body.classList.add("govuk-frontend-supported")

// The Digital Standards site decodes the snippets as HTML entities.
const escapeSource = (source) => source
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')

const publishStorySource = (story, { args, id, loaded, parameters, viewMode }) => {
  const renderedStory = story()
  const { importPath, macroExport } = parameters
  const html = loaded?.html
  const url = new URL(window.location.href)

  if (window.parent === window || viewMode !== 'story' || url.searchParams.get('id') !== id ||
      typeof html !== 'string' || !importPath || !macroExport) {
    return renderedStory
  }

  const nunjucks = [
    `{% from ${JSON.stringify(importPath)} import ${macroExport} %}`,
    '',
    `{{ ${macroExport}(${JSON.stringify(args, null, 2)}) }}`
  ].join('\n')

  window.parent.postMessage({
    type: 'lbbcamden.story-source',
    href: url.href,
    html: escapeSource(html.trim()),
    nunjucks: escapeSource(nunjucks)
  }, '*')

  return renderedStory
}

/** @type { import('@storybook/html').Preview } */
const preview = {
  tags: ["autodocs"],
  decorators: [
    publishStorySource,
    (story => {
      setTimeout(() => {
        govuk.initAll()
        lbcamden.initAll()
      })
      return story()
    })
  ]
};

export default preview;
