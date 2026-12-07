import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import "./Carousel.css";

export interface CarouselImage {
    src: string;
    alt: string;
}

interface CarouselProps {
    images: CarouselImage[];
    delay?: number;
}

export default function Carousel({ images, delay = 5000 }: CarouselProps) {
    const [emblaRef] = useEmblaCarousel({ loop: true }, [
        Autoplay({ delay, stopOnInteraction: false }),
    ]);

    return (
        <div ref={emblaRef} className="carousel">
            <div className="carousel__track">
                {images.map(({ src, alt }) => (
                    <img key={src} src={src} alt={alt} className="carousel__slide" />
                ))}
            </div>
        </div>
    );
}