import Carousel from "./components/Carousel.tsx";
import bananagrams from '../public/homeImages/bananagrams.jpg'
import caldera from '../public/homeImages/caldera.jpg'
import midna from '../public/homeImages/midna.jpg'

import resume from '../public/Max Clarke Resume Nov26_page-0001.jpg'



export function Home(){
    return (
        <div>
            <div className="ecdh-app">
                <div className="ecdh-shell">
                    <h1 className="ecdh-title">Welcome to Max Clarke's Website!</h1>
                    <Carousel images={[
                        {src: caldera, alt: "caldera"},
                        {src: bananagrams, alt: "bananagrams"},
                        {src: midna, alt: "Midna"}
                    ]}/>
                    <div style={{ display: 'flex', justifyContent: 'center'}}>
                        <img src={resume} alt="Resume Nov26_page-0001" style={{ width: '80%' }} />
                    </div>
                </div>
            </div>
        </div>
    )
}