import { Button } from './Button'
import { GridIcon } from './Shapes'

export function SelectButton({ onClick }: { onClick: () => void }) {
  return (
    <Button size="small" onClick={onClick} aria-label="ジャンルを えらぶ">
      <GridIcon />
      えらぶ
    </Button>
  )
}
