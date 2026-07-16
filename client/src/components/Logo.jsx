import React from 'react';

/**
 * Logo Component.
 * Renders the high-fidelity blue diamond grid logo (Binance-style).
 *
 * @param {Object} props
 * @param {string} [props.className] - Tailwind or custom CSS classes.
 * @param {number|string} [props.size] - Width/height of the logo in pixels.
 * @param {string} [props.color] - Fill color of the logo (defaults to currentColor).
 */
const Logo = ({ className = '', size = 24, color = 'currentColor' }) => {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M16.624 13.92l2.717 2.716-7.353 7.353-7.352-7.352 2.717-2.717 4.636 4.66 4.635-4.66zm4.637-4.636L24 12l-2.715 2.716L18.568 12l2.693-2.716zm-9.272 0l2.716 2.692-2.717 2.717L9.272 12l2.716-2.715zm-9.273 0L5.41 12l-2.692 2.692L0 12l2.716-2.716zM11.99.01l7.352 7.33-2.717 2.715-4.636-4.636-4.635 4.66-2.716-2.716z" />
    </svg>
  );
};

export default Logo;
