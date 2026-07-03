import { useEffect, useRef, useState } from 'react';

import Places from './components/Places.jsx';
import { AVAILABLE_PLACES } from './data.js';
import { sortPlacesByDistance } from './loc.js';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import logoImg from './assets/logo.png';

function App() {
  const modal = useRef();
  const selectedPlace = useRef();
  const [pickedPlaces, setPickedPlaces] = useState([]);
  const [availablePlaces, setAvailablePlaces] = useState([]);

  //* Using the useEffect hook to handle side-effects (outside of React's reach e.g. fetching data from API, timers, etc...)
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        console.log(`latitude: ${lat} - longitude: ${lng}`);
        const currAvailableLocation = sortPlacesByDistance(
          AVAILABLE_PLACES,
          lat,
          lng,
        );
        setAvailablePlaces(currAvailableLocation);
      },
      err => console.error(err),
    );
  }, []); // The empty array is the dependencies array use to compare if the array changes and if it changes it will re-render and not of it doesn't.

  //! This is an EXAMPLE of SIDE EFFECT! On this code below will produce an INFINITE LOOP!
  // navigator.geolocation.getCurrentPosition(pos => {
  //   const { latitude: lat, longitude: lng } = pos.coords;
  //   const currUserPlace = sortPlacesByDistance(AVAILABLE_PLACES, lat, lng);
  //   // setAvailablePlaces(currUserPlace);  //? This line here will set the state after the position has been fetched and will re-render the app and thus will re-render this line again and again...
  // });

  console.log('APP COMPONENT RENDERED...');

  function handleStartRemovePlace(id) {
    modal.current.open();
    selectedPlace.current = id;
  }

  function handleStopRemovePlace() {
    modal.current.close();
  }

  function handleSelectPlace(id) {
    setPickedPlaces(prevPickedPlaces => {
      if (prevPickedPlaces.some(place => place.id === id)) {
        return prevPickedPlaces;
      }
      const place = AVAILABLE_PLACES.find(place => place.id === id);
      return [place, ...prevPickedPlaces];
    });
  }

  function handleRemovePlace() {
    setPickedPlaces(prevPickedPlaces =>
      prevPickedPlaces.filter(place => place.id !== selectedPlace.current),
    );
    modal.current.close();
  }

  return (
    <>
      <Modal ref={modal}>
        <DeleteConfirmation
          onCancel={handleStopRemovePlace}
          onConfirm={handleRemovePlace}
        />
      </Modal>

      <header>
        <img src={logoImg} alt="Stylized globe" />
        <h1>PlacePicker</h1>
        <p>
          Create your personal collection of places you would like to visit or
          you have visited.
        </p>
      </header>
      <main>
        <Places
          title="I'd like to visit ..."
          fallbackText={'Select the places you would like to visit below.'}
          places={pickedPlaces}
          onSelectPlace={handleStartRemovePlace}
        />
        <Places
          title="Available Places"
          places={availablePlaces}
          onSelectPlace={handleSelectPlace}
          fallbackText="Getting current location..."
        />
      </main>
    </>
  );
}

export default App;
