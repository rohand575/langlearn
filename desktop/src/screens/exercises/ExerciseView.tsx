import type { ExerciseProps } from './common';
import { SelectTranslation } from './SelectTranslation';
import { FillBlank } from './FillBlank';
import { TypeTranslation } from './TypeTranslation';
import { ListenType } from './ListenType';
import { WordBank } from './WordBank';
import { MatchPairs } from './MatchPairs';

export function ExerciseView(props: ExerciseProps) {
  switch (props.exercise.type) {
    case 'select_translation':
      return <SelectTranslation {...props} />;
    case 'fill_blank':
      return <FillBlank {...props} />;
    case 'type_translation':
      return <TypeTranslation {...props} />;
    case 'listen_type':
      return <ListenType {...props} />;
    case 'word_bank':
      return <WordBank {...props} />;
    case 'match_pairs':
      return <MatchPairs {...props} />;
    default:
      return null;
  }
}
