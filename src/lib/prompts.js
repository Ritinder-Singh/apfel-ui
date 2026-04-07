export function boilerplatePrompt({ framework, name, options }) {
  const lang = frameworkLang(framework);
  const selected = options.filter(Boolean).join(', ') || 'none';
  return `Write only ${lang} code. Create a ${framework} project boilerplate named ${name}. Include: ${selected}. Output each file as a separate code block with the filename as a comment on the first line.`;
}

export function functionWriterPrompt({ language, name, description, inputs, output }) {
  return `Write only ${language} code. Write a function called ${name} that ${description}. Input: ${inputs}. Output: ${output}. Include type hints and a docstring.`;
}

export function scriptGenPrompt({ language, description, source, destination }) {
  return `Write only ${language} code. Write a script that ${description}. Input comes from ${source}. Output goes to ${destination}. Include argparse/error handling.`;
}

export function explainerPrompt({ code, detail }) {
  return `Explain what this code does in ${detail} terms. Be concise.\n\n${code}`;
}

export function newProjectPrompt({ type, language, features }) {
  const feat = features.length ? features.join(', ') : 'basic setup';
  return `Write only code and comments. Generate a complete starter project for a ${type} in ${language}. Features: ${feat}. Output each file as a code block with filename comment on line 1. Keep each file under 50 lines. Include a README.md at the end.`;
}

export function regexBuilderPrompt({ description, language, examples }) {
  const exPart = examples ? ` Test it against these examples: ${examples}.` : '';
  return `Write only ${language} code. Write a regex pattern that matches ${description}.${exPart} Output: the pattern as a raw string, then a one-line comment explaining it.`;
}

export function debugHintPrompt({ code, error, language }) {
  const errPart = error ? ` which produces this error: ${error}` : '';
  return `Look at this ${language} code${errPart}. List only the likely bugs as a numbered list. Do not rewrite the code.\n\n${code}`;
}

export function rawPrompt({ userMessage }) {
  return userMessage;
}

function frameworkLang(framework) {
  const map = {
    FastAPI: 'Python',
    Flask: 'Python',
    Express: 'JavaScript',
    'Next.js': 'JavaScript',
    'Plain Python': 'Python',
  };
  return map[framework] || 'code';
}
