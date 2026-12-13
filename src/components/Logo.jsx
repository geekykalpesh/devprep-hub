export function DevPrepMark({ className = "w-9 h-9" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Outer ring */}
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M50 4C75.4 4 96 24.6 96 50C96 75.4 75.4 96 50 96C24.6 96 4 75.4 4 50C4 24.6 24.6 4 50 4ZM50 8.5C27.1 8.5 8.5 27.1 8.5 50C8.5 72.9 27.1 91.5 50 91.5C72.9 91.5 91.5 72.9 91.5 50C91.5 27.1 72.9 8.5 50 8.5Z"
      />
      {/* Inner double-ring top & bottom crescent accents */}
      <path
        fill="currentColor"
        d="M16 26C26 13 42 9.5 54 10.5C69 11.8 81 19 87 32C80 21 67 14.5 53 13.5C39 12.5 25 17 16 26Z"
      />
      <path
        fill="currentColor"
        d="M84 74C74 87 58 90.5 46 89.5C31 88.2 19 81 13 68C20 79 33 85.5 47 86.5C61 87.5 75 83 84 74Z"
      />
      {/* Intertwined D */}
      <path
        fill="currentColor"
        d="M21 35H41L45.5 41H27.2V59H33.5C38.2 59 40 54.5 40 50C40 47 39 44.8 37.4 43.2H43.8C45.4 45.2 46.2 47.5 46.2 50C46.2 58.5 40.8 65 33.5 65H21V35Z"
      />
      {/* Intertwined P */}
      <path
        fill="currentColor"
        d="M45.5 35H64C73 35 78.5 40.2 78.5 46.8C78.5 53.2 73 57.5 64 57.5H55.7V65H49.5V51.5H64C69.5 51.5 72.3 49.4 72.3 46.2C72.3 43 69.5 41 64 41H50L45.5 35Z"
      />
    </svg>
  );
}
