import type { ChangeEvent } from "react"
import { Button } from "#/components/ui/button"
import { IconMinus, IconPlus } from "@tabler/icons-react"

interface QuantitySelectorProps {
	value: number
	onChange: (value: number) => void
	min?: number
	max?: number
}

export function QuantitySelector({
	value,
	onChange,
	min = 1,
	max = 99,
}: QuantitySelectorProps) {
	const decrement = () => {
		if (value > min) onChange(value - 1)
	}

	const increment = () => {
		if (value < max) onChange(value + 1)
	}

	const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value
		if (raw === "") return
		const val = parseInt(raw, 10)
		if (isNaN(val)) return
		if (val < min) onChange(min)
		else if (val > max) onChange(max)
		else onChange(val)
	}

	const handleBlur = () => {
		if (value < min) onChange(min)
		else if (value > max) onChange(max)
	}

	return (
		<div className="flex items-center gap-1">
			<Button
				type="button"
				variant="outline"
				size="icon-xs"
				onClick={decrement}
				disabled={value <= min}
			>
				<IconMinus />
			</Button>
			<input
				type="number"
				value={value}
				onChange={handleInputChange}
				onBlur={handleBlur}
				min={min}
				max={max}
				className="h-7 w-12 rounded-md border border-input bg-input/20 px-1 text-center text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
			/>
			<Button
				type="button"
				variant="outline"
				size="icon-xs"
				onClick={increment}
				disabled={value >= max}
			>
				<IconPlus />
			</Button>
		</div>
	)
}
