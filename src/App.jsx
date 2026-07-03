import { useEffect, useRef, useState } from 'react';

import Places from './components/Places.jsx';
import { AVAILABLE_PLACES } from './data.js';
import { sortPlacesByDistance } from './loc.js';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import logoImg from './assets/logo.png';

// localStorage.clear('selectedPlaces');

//* Perfect example of a side-effect that does not need useEffect() hook. Because the effect is not an asynchrounous operation tasks like getting or setting a localStorage API.
const storedIDs = JSON.parse(localStorage.getItem('selectedPlaces')) || [];
const storedPlaces = storedIDs.map(id =>
  AVAILABLE_PLACES.find(place => place.id === id),
);

const addStoredPlaces = function (id) {
  if (storedIDs.indexOf(id) === -1) {
    localStorage.setItem('selectedPlaces', JSON.stringify([id, ...storedIDs])); // prettier-ignore
  }
};

const removeStoredPlaces = function (selectedCurrentPlace) {
  localStorage.setItem('selectedPlaces', JSON.stringify(storedIDs.filter(id => id !== selectedCurrentPlace))) // prettier-ignore
};

function App() {
  const modal = useRef();
  const selectedPlace = useRef();
  const [pickedPlaces, setPickedPlaces] = useState(storedPlaces);
  const [availablePlaces, setAvailablePlaces] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  //* Using the useEffect hook to handle side-effects (outside of React's reach e.g. fetching data from API, timers, etc...)
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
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

  console.log('APP COMPONENT RENDER...');

  function handleStartRemovePlace(id) {
    // modal.current.open();
    setIsModalOpen(true);
    selectedPlace.current = id;
  }

  function handleStopRemovePlace() {
    // modal.current.close();
    setIsModalOpen(false);
  }

  function handleSelectPlace(id) {
    setPickedPlaces(prevPickedPlaces => {
      if (prevPickedPlaces.some(place => place.id === id)) {
        return prevPickedPlaces;
      }
      const place = AVAILABLE_PLACES.find(place => place.id === id);
      return [place, ...prevPickedPlaces];
    });

    addStoredPlaces(id);
    // const storedIDs = JSON.parse(localStorage.getItem('selectedPlaces')) || []; // prettier-ignore
    // if (storedIDs.indexOf(id) === -1) {
    //   localStorage.setItem('selectedPlaces', JSON.stringify([id, ...storedIDs])); // prettier-ignore
    // }
  }

  function handleRemovePlace() {
    setPickedPlaces(prevPickedPlaces =>
      prevPickedPlaces.filter(place => place.id !== selectedPlace.current),
    );
    // modal.current.close();
    setIsModalOpen(false);

    const storedIDs = JSON.parse(localStorage.getItem('selectedPlaces')) || [];
    removeStoredPlaces(selectedPlace.current);
    // localStorage.setItem('selectedPlaces', JSON.stringify(storedIDs.filter(id => id !== selectedPlace.current))) // prettier-ignore
  }

  return (
    <>
      <Modal open={isModalOpen} onClose={handleStopRemovePlace}>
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
