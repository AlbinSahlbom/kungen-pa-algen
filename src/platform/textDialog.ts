interface TextDialogOptions {
  title: string;
  help: string;
  value?: string;
  /** Texten på knappen som utför något. */
  action: string;
  /** Får texten och ger ett meddelande att visa, eller null för att stänga. */
  onAction: (text: string) => Promise<string | null> | string | null;
}

/** En dialogruta i sidan, eftersom text inte går att klistra in i en spelyta. */
export function showTextDialog({ title, help, value, action, onAction }: TextDialogOptions): void {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', title);
  const heading = document.createElement('h2');
  heading.textContent = title;
  const text = document.createElement('p');
  text.textContent = help;
  const area = document.createElement('textarea');
  area.rows = 5;
  area.spellcheck = false;
  area.value = value ?? '';
  area.readOnly = value !== undefined;
  area.setAttribute('aria-label', 'Kod');
  const message = document.createElement('p');
  message.setAttribute('role', 'status');
  const run = document.createElement('button');
  run.textContent = action;
  const close = document.createElement('button');
  close.textContent = 'Stäng';
  const buttons = document.createElement('div');
  buttons.append(run, close);
  dialog.append(heading, text, area, message, buttons);

  run.addEventListener('click', () => {
    void Promise.resolve(onAction(area.value)).then((answer) => {
      if (answer === null) dialog.close();
      else message.textContent = answer;
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  if (area.readOnly) area.select();
}

/** Kopierar till urklipp. Ger falskt om webbläsaren inte tillåter det. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
