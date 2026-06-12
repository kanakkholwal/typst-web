export const templates = {
  blank: `#set page(margin: 2cm)

= Untitled

Start typing here.
`,
  article: `#set page(margin: 2cm)
#set text(font: "Libertinus Serif", size: 11pt)

= A Precise Article Title

Author Name

== Abstract

Write a sharp summary of your document here.

== Introduction

Typst is fast, expressive, and well-suited for structured technical writing.
`,
  letter: `#set page(margin: 2.2cm)

#align(right)[
  June 12, 2026
]

Dear Recipient,

I am writing to share an update regarding the attached proposal.

Sincerely,

Your Name
`,
  thesis: `#set page(margin: 2.5cm)

= Chapter One

== Research Context

This chapter introduces the research context, core questions, and argument.

== Method

Describe the method, assumptions, and sources here.
`
} as const;

export type TemplateKey = keyof typeof templates;

export const defaultDocument = templates.blank;
