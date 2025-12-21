export default function AppLogo() {
    return (
        <>
            <img 
                src="/logo-cafezinho.png" 
                alt="Cafezinho" 
                className="h-8 w-auto"
            />
            <div className="ml-2 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    Cafezinho
                </span>
            </div>
        </>
    );
}
