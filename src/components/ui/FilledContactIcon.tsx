const paths = {
  mobile: "M8 1.5h8A3.5 3.5 0 0 1 19.5 5v14a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 19V5A3.5 3.5 0 0 1 8 1.5Zm-.5 3a.75.75 0 0 0-.75.75v12.5a.75.75 0 0 0 .75.75h9a.75.75 0 0 0 .75-.75V5.25a.75.75 0 0 0-.75-.75H15l-.5 1h-5l-.5-1Zm2.75 15a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 0-1.5Z",
  email: "M4 5h16a2 2 0 0 1 1.8 1.1L12 12.7 2.2 6.1A2 2 0 0 1 4 5ZM2 8.2l9.4 6.3a1 1 0 0 0 1.2 0L22 8.2V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z",
  sms: "M5 3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H8l-4.4 3.1A1 1 0 0 1 2 21.3V6a3 3 0 0 1 3-3Zm2 6.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm5 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm5 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z",
};

export default function FilledContactIcon({ kind }: { kind: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={paths[kind]} fillRule="evenodd" />
    </svg>
  );
}
