const Score = ({ name, area }) => {
  return (
    <li>
      <div>
        <span>{name}</span> - {area === null || area === undefined
          ? <span>no data</span>
          : <span>{area} km<sup>2</sup></span>}
      </div>
    </li>
  );
};

export default Score;
