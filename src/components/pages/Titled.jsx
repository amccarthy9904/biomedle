import usePageTitle from './usePageTitle';

// Sets document.title while the wrapped route is shown.
const Titled = ({ title, children }) => {
  usePageTitle(title);
  return children;
};

export default Titled;
