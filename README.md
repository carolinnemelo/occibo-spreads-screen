# Occibo spreads screen

Working prototype of the spreads screen of a children's book editor, built from a Figma design with React, TypeScript and Vite. No UI library.

Try it: https://carolinnemelo.github.io/occibo-spreads-screen/

## Run it

```bash
npm install
npm run dev
```

`npm run build` checks the types and creates the production files. Every push to `main` publishes the site on GitHub Pages.

## What it does

- Select, drag and resize text boxes, with undo and redo.
- Style the selected text box, or all spreads when nothing is selected.
- Wrap text around a picture and turn page numbers on or off, per spread or for the whole book.
- Ask before a change replaces different settings on other spreads.
- Mark a spread with "Review needed" when its text leaves the safe zone.
- Move toolbar tools into the "…" menu as the screen gets narrower. Drag the handles on the sides to see it.

## Structure

```
src/components/
  edit-text-toolbar/   The toolbar. It has no state of the book, everything comes from props.
  spreads-screen/      The screen: header, list of spreads, canvas and dialog.
    useBookEditor.ts   Book state, undo history and all the edits.
    book.ts            Types and sample book.
  resizable-frame/     Handles that change the width of the screen, only for the demo.
```

## Limits

The book is sample data and nothing is saved. The top steps, credits, "Go to scene" and "Back to chapters" are only visual, and the story text cannot be edited.
