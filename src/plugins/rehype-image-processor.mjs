import { visit } from 'unist-util-visit'

function isLineartIllustration(imgNode) {
  const src = String(imgNode.properties?.src ?? '')
  return /\/images\/illustrations\//i.test(src)
}

function createFigure(imgNode, isInGallery = false, figNumber = null) {
  const altText = imgNode.properties?.alt
  const shouldSkipCaption = !altText || altText.startsWith('_')
  const lineart = isLineartIllustration(imgNode)

  if (lineart) {
    imgNode.properties = {
      ...(imgNode.properties || {}),
      'data-illustration': 'lineart',
    }
  }

  if (shouldSkipCaption && !isInGallery) {
    return imgNode
  }

  const children = [
    {
      type: 'element',
      tagName: 'div',
      properties: { className: ['stone-figure-media'] },
      children: [imgNode],
    },
  ]

  if (!shouldSkipCaption) {
    const captionChildren = !isInGallery && figNumber !== null
      ? [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['stone-fig-num'] },
            children: [{ type: 'text', value: `FIG ${String(figNumber).padStart(2, '0')}` }],
          },
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['stone-fig-text'] },
            children: [{ type: 'text', value: altText }],
          },
        ]
      : [{ type: 'text', value: altText }]

    children.push({
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: captionChildren,
    })
  }

  const classNames = isInGallery
    ? ['gallery-item']
    : ['stone-figure', ...(lineart ? ['stone-figure-lineart'] : [])]

  return {
    type: 'element',
    tagName: 'figure',
    properties: { className: classNames },
    children,
  }
}

export function rehypeImageProcessor() {
  return (tree) => {
    let figCounter = 0

    visit(tree, 'element', (node, index, parent) => {
      // Skip non-paragraph elements, empty paragraphs, and orphaned nodes
      if (node.tagName !== 'p' || !node.children || node.children.length === 0 || !parent) {
        return
      }

      // Collect images from paragraph
      const imgNodes = []
      for (const child of node.children) {
        if (child.tagName === 'img') {
          imgNodes.push(child)
        }
        else if (child.type !== 'text' || child.value.trim() !== '') {
          return // Skip paragraphs with non-image content
        }
      }

      if (imgNodes.length === 0) {
        return
      }

      const isInGallery = parent?.properties?.className?.includes('gallery-container')

      // Gallery container: convert images to figures
      if (isInGallery) {
        const figures = imgNodes.map(imgNode => createFigure(imgNode, true))
        parent.children.splice(index, 1, ...figures)
        return
      }

      // Single image: convert to figure in non-gallery containers
      if (imgNodes.length === 1) {
        const altText = imgNodes[0].properties?.alt
        const hasCaption = Boolean(altText && !altText.startsWith('_'))
        const nextNum = hasCaption ? ++figCounter : null
        const figure = createFigure(imgNodes[0], false, nextNum)
        if (figure !== imgNodes[0]) {
          // Only replace if conversion happened
          node.tagName = 'figure'
          node.properties = figure.properties
          node.children = figure.children
        }
        return
      }

      // Multiple images: unwrap in non-gallery containers
      parent.children.splice(index, 1, ...imgNodes)
    })
  }
}
