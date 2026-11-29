interface FormFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    autoComplete?: string;
    required?: boolean;
    placeholder?: string;
}

function FormField({
    id,
    label,
    value,
    onChange,
    type = "text",
    autoComplete,
    required = false,
    placeholder,
}: FormFieldProps) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-stone-700"
            >
                {label}
            </label>

            <input
                id={id}
                type={type}
                autoComplete={autoComplete}
                required={required}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="
                    w-full
                    border-b-2
                    border-amber-700/40
                    bg-transparent
                    px-1
                    py-2
                    outline-none
                    focus:border-amber-700
                "
            />
        </div>
    );
}

export default FormField;