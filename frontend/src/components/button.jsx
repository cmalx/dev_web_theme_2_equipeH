export default function MyButton({
    color,
    content,
    handleClick,
    component: ButtonComponent = "button",
    className = "button",
    style,
    ...otherProps
}) {
    return <ButtonComponent
        onClick={handleClick}
        style={{ color, ...style }}
        className={className}
        {...otherProps}
    >
        {content}
    </ButtonComponent>
}