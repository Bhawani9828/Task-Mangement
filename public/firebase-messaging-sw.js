importScripts("https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js");
importScripts(
  "https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js"
);

// const firebaseConfig = {
//   apiKey: "AIzaSyC-lg0UjkAS9Xp2x_zU4Q4FoKVSuaaq2hk",
//   authDomain: "todo-management-f3cf6.firebaseapp.com",
//   projectId: "todo-management-f3cf6",
//   storageBucket: "todo-management-f3cf6.firebasestorage.app",
//   messagingSenderId: "675339698183",
//   appId: "1:675339698183:web:ca375af61d3b037f81eaa2"
// };


const firebaseConfig = {
  apiKey: "AIzaSyAkdSi4MK2e55p_aOqmIbaXDeEkoriU6bs",
  authDomain: "test001-37c20.firebaseapp.com",
  projectId: "test001-37c20",
  storageBucket: "test001-37c20.firebasestorage.app",
  messagingSenderId: "1008628599680",
  appId: "1:1008628599680:web:e85a19256b415034460f65",
  measurementId: "G-Y1HNNSYMNR"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.image,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
