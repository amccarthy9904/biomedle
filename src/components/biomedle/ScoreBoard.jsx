import React from 'react';
import Score from './Score';

const ScoreBoard = ({ scores, guessLimit }) => {
  return (
    <div>
      <div className='guess_counter'>
        <p>Guesses: {scores.length} / {guessLimit}</p>
      </div>
      <ul className='score_list'>
        {scores.map((score) => (
          <Score key={score.key} name={score.name} area={score.area} />
        ))}
      </ul>
    </div>
  );
};

export default ScoreBoard;
