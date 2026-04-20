/**
 * Format paisa (1/100 of a rupee) to ₹ with Indian locale.
 */
export const formatRupees = (paisa: number): string => {
  const rupees = paisa / 100;
  return `₹${rupees.toLocaleString('en-IN')}`;
};

/**
 * Format a date string to DD-MMM-YYYY.
 */
export const formatDate = (dateString: string): string => {
  const d = new Date(dateString);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  return `${day}-${mon}-${yr}`;
};

/**
 * Truncate a string with ellipsis.
 */
export const truncate = (str: string, maxLen: number): string =>
  str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;

/**
 * Generate initials from a name.
 */
export const initials = (name: string): string =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
