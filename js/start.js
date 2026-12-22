(() => {
 document.body.classList.add('teaching-view');
 window.SCMApp.navigate('simulations');
 document.querySelector('#sim-module').value = 'safety';
 document.querySelector('#sim-module').dispatchEvent(new Event('change'));
})();
