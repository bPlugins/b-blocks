import { useEffect } from "react";

const useDragg = (isDragging, containerRef, setPosition, setIsDragging, orientation) => {
	const handleMove = (event) => {
		if (!isDragging || !containerRef.current) return;
		const rect = containerRef.current.getBoundingClientRect();
		const client = "touches" in event ? event.touches[0] : event;
		const pos = orientation === "horizontal" ? client.clientX - rect.left : client.clientY - rect.top;
		const newPosition = (pos / (orientation === "horizontal" ? rect.width : rect.height)) * 100;
		setPosition(Math.min(Math.max(newPosition, 0), 100));
	};

	useEffect(() => {
		if (!isDragging) return;
		const handleMouseUp = () => setIsDragging(false);
		const handleMouseMove = (e) => handleMove(e);
		const handleTouchMove = (e) => handleMove(e);
		window.addEventListener("mousemove", handleMouseMove);
		window.addEventListener("mouseup", handleMouseUp);
		window.addEventListener("touchmove", handleTouchMove);
		window.addEventListener("touchend", handleMouseUp);
		return () => {
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("mouseup", handleMouseUp);
			window.removeEventListener("touchmove", handleTouchMove);
			window.removeEventListener("touchend", handleMouseUp);
		};
	}, [isDragging]);
};

export default useDragg;