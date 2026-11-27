const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.4",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function Mark({ name }) {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      {name === "time" && (
        <>
          <rect x="4" y="9" width="24" height="14" rx="3" {...stroke} />
          <circle cx="9" cy="16" r="1.1" fill="currentColor" />
          <circle cx="13" cy="16" r="1.1" fill="currentColor" />
          <circle cx="17" cy="16" r="1.1" fill="currentColor" />
          <circle cx="21" cy="16" r="1.1" fill="currentColor" />
          <circle cx="25" cy="16" r="1.1" fill="currentColor" />
        </>
      )}
      {name === "weather" && (
        <>
          <circle cx="12" cy="12" r="3.2" {...stroke} />
          <path d="M12 6.5v1.6M12 16v1.6M7.2 12H5.6M18.4 12h-1.6M8.4 8.4l-1.1-1.1M15.6 15.6l1.1 1.1M15.6 8.4l1.1-1.1M8.4 15.6l-1.1 1.1" {...stroke} />
          <path d="M14 20.5h8.2a3.3 3.3 0 0 0 .4-6.6 4.4 4.4 0 0 0-8.4 1.2 2.8 2.8 0 0 0-.2 5.4z" {...stroke} />
        </>
      )}
      {name === "quote" && (
        <>
          <path d="M8 12c0-2.4 1.6-4 4-4" {...stroke} />
          <path d="M7 18.5c1.2-1.4 2.4-2.2 4.2-2.2 1.6 0 2.6.8 2.6 2.2S12.8 21 11.2 21 8 19.8 8 18.5z" {...stroke} />
          <path d="M18 14h8M18 18h6" {...stroke} />
          <path d="M24.5 22.5l.7 1.6 1.6.3-1.3 1.1.4 1.6-1.4-.9-1.4.9.4-1.6-1.3-1.1 1.6-.3z" fill="currentColor" />
        </>
      )}
      {name === "live" && (
        <>
          <circle cx="16" cy="16" r="2.1" fill="currentColor" />
          <path d="M11.2 11.2a6.8 6.8 0 0 0 0 9.6M20.8 11.2a6.8 6.8 0 0 1 0 9.6" {...stroke} />
          <path d="M8 8a11 11 0 0 0 0 16M24 8a11 11 0 0 1 0 16" {...stroke} />
        </>
      )}
      {name === "sky" && (
        <>
          <path d="M8 21h13.5a4 4 0 0 0 .5-8 5.2 5.2 0 0 0-10-.8A3.4 3.4 0 0 0 8 21z" {...stroke} />
          <path d="M22 8.5v2M26.2 10.2l-1.4 1.4M27.5 14.5h-2" {...stroke} />
        </>
      )}
      {name === "focus" && (
        <>
          <circle cx="16" cy="16" r="9" {...stroke} />
          <path d="M16 7a9 9 0 0 1 7.8 4.5" {...stroke} />
          <path d="M16 16V10" {...stroke} />
          <circle cx="16" cy="16" r="1.3" fill="currentColor" />
        </>
      )}
      {name === "bell" && (
        <>
          <path d="M10 21.5h12l-1.2-2.2V14a4.8 4.8 0 0 0-9.6 0v5.3z" {...stroke} />
          <path d="M14 23.2a2 2 0 0 0 4 0" {...stroke} />
          <path d="M16 7.2v1.6" {...stroke} />
        </>
      )}
      {name === "pair" && (
        <>
          <rect x="3.5" y="11" width="10" height="10" rx="2.2" {...stroke} />
          <rect x="18.5" y="11" width="10" height="10" rx="2.2" {...stroke} />
          <path d="M13.5 16h5" {...stroke} />
        </>
      )}
      {name === "face" && (
        <>
          <circle cx="15" cy="16" r="8" {...stroke} />
          <circle cx="12.2" cy="15" r="0.9" fill="currentColor" />
          <circle cx="17.8" cy="15" r="0.9" fill="currentColor" />
          <path d="M12.4 18.6c.8 1.2 2 1.8 3.2 1.8s2.2-.6 2.8-1.6" {...stroke} />
          <path d="M24 8.2l.6 1.5 1.5.3-1.2 1 .4 1.5-1.3-.8-1.3.8.4-1.5-1.2-1 1.5-.3z" fill="currentColor" />
        </>
      )}
      {name === "now" && (
        <>
          <circle cx="16" cy="16" r="10" {...stroke} />
          <path d="M16 9.5V16l4.2 2.6" {...stroke} />
          <circle cx="16" cy="16" r="1.2" fill="currentColor" />
        </>
      )}
      {name === "ahead" && (
        <>
          <path d="M7 22c2.2-5.5 5-8.2 9-9.5" {...stroke} />
          <path d="M14 8.5h7.5V16" {...stroke} />
          <path d="M21.5 8.5 12 18" {...stroke} />
        </>
      )}
      {name === "join" && (
        <>
          <rect x="7" y="6" width="14" height="18" rx="2.5" {...stroke} />
          <path d="M11 12h6M11 16h6M11 20h3.5" {...stroke} />
          <path d="M11 8.5h4" {...stroke} />
        </>
      )}
      {name === "home" && (
        <>
          <path d="M6.5 14.5 16 7l9.5 7.5" {...stroke} />
          <path d="M9 13.5V23h5.2v-5.2h3.6V23H23V13.5" {...stroke} />
        </>
      )}
      {name === "music" && (
        <>
          <path d="M12 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" {...stroke} />
          <path d="M15 19V7.5l9-2V17" {...stroke} />
          <path d="M24 17a3 3 0 1 0 0-6" {...stroke} />
        </>
      )}
    </svg>
  );
}
