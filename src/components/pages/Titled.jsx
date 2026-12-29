import { useLocation } from 'react-router-dom';
import usePageTitle, { useCanonical } from './usePageTitle';

// Sets document.title and the canonical link while the wrapped route is shown.
const Titled = ({ title, children }) => {
  usePageTitle(title);
  useCanonical(useLocation().pathname);
  return children;
};

export default Titled;
