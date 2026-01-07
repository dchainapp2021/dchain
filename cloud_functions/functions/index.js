const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

// // Create and Deploy Your First Cloud Functions
// // https://firebase.google.com/docs/functions/write-firebase-functions
//
exports.helloWorld = functions.https.onRequest((request, response) => {
  functions.logger.info("Hello logs!", {structuredData: true});
  response.send("Hello from Firebase!");
});

exports.updateTour = functions.firestore.document("tours/{tourId}")
    .onUpdate((change, context) => {
      console.log("----------------start function tour--------------------");
      // Get an object representing the document
      // e.g. {'name': 'Marie', 'age': 66}
      const newValue = change.after.data();

      let token;
      if (newValue.etat == "current") {
        admin
            .firestore()
            .collection("users")
            .doc(newValue.idUser)
            .get().then((documentSnapshot) => {
              console.log("-----documentSnapshot.data-----");
              console.log("Found user to: ", documentSnapshot.data().id);
              console.log( documentSnapshot.data());
              token = documentSnapshot.data().token;
              const payload = {
                notification: {
                  title: "Votre tour",
                  body: "c'est votre tour dans la société" +
                  "que vous avez résèrvé",
                  sound: "beep.mp3"
                },
              };
              console.log("token66 = " + token);
              admin
                  .messaging()
                  .sendToDevice(token, payload)
                  .then((response) => {
                    console.log("Successfully sent message:", response);
                  })
                  .catch((error) => {
                    console.log("Error sending message:", error);
                  });

              console.log("--------next tour-------- "+ change.after.id);
              admin
                  .firestore()
                  .collection("societes")
                  .where("tours", "array-contains-any", [change.after.id])
                  .get()
                  .then((querySnapshot) => {
                    console.log("--------societes22-------- ");
                    querySnapshot.forEach((societe) => {
                      console.log("--------societe-------- " +
                      societe.data().nom);
                      let index = 0;
                      societe.data().tours.forEach((tour) => {
                        console.log("tour suivant = " +
                        societe.data().tours[index]);
                        if (societe.data().tours[index] ==
                        change.after.id) {
                          console.log("nbr des tours = "+
                          societe.data().tours.length);
                          if (index < societe.data().tours.length) {
                            console.log("tour suivant final = " +
                            societe.data().tours[index+1]);
                            admin
                                .firestore()
                                .collection("tours")
                                .doc(societe.data().tours[index+1])
                                .get().then((documentSnapshot) => {
                                  console.log("idUser = " +
                                  documentSnapshot.data().idUser);

                                  admin
                                      .firestore()
                                      .collection("users")
                                      .doc(documentSnapshot.data().idUser)
                                      .get().then((documentSnapshot2) => {
                                        console.log("userTo: ",
                                            documentSnapshot2.data().token);
                                        console.log("userTe: ",
                                            documentSnapshot2.data().numTel);
                                        const payload = {
                                          notification: {
                                            title: "Votre tour !",
                                            body: "Votre tour est approche" +
                                            "que vous avez résèrvé",
                                            sound: "beep.mp3"
                                          },
                                        };
                                        admin
                                            .messaging()
                                            .sendToDevice(documentSnapshot2.
                                                data().token, payload)
                                            .then((response) => {
                                              console.log("Successfully" +
                                              "sent message:", response);
                                            })
                                            .catch((error) => {
                                              console.log("Error" +
                                              "sending message:", error);
                                            });
                                      });
                                });
                          }
                        }
                        index = index + 1;
                      });
                    });
                  });
            });
      }
      return null;
    });
exports.updateSociete = functions.firestore.document("societes/{societesId}")
    .onUpdate((change, context) => {
      console.log("updated");
      const newValue = change.after.data();
      // const previousValue = change.before.data();


      if (newValue.etatChaine == "desactive") {
        admin
            .firestore()
            .collection("societes")
            .doc(newValue.id)
            .get().then((documentSnapshot) => {
              documentSnapshot.data().tours.forEach((tour) => {
                admin
                    .firestore()
                    .collection("tours")
                    .doc(tour)
                    .get().then((documentSnapshot2) => {
                      if (documentSnapshot2.data().etat == "attente") {
                        admin
                            .firestore()
                            .collection("users")
                            .doc(documentSnapshot2.data().idUser)
                            .get().then((documentSnapshot3) => {
                              const payload = {
                                notification: {
                                  title: "تم غلق غرفة الانتظار",
                                  body: "سبب الغلق : " +
                                  newValue.messageUrgence,
                                },
                              };
                              admin
                                  .messaging()
                                  .sendToDevice(documentSnapshot3.data().token
                                      , payload)
                                  .then((response) => {
                                    console.log("Successfully sent message:"
                                        , response);
                                  })
                                  .catch((error) => {
                                    console.log("Error sending message:"
                                        , error);
                                  });
                            });
                      }
                    });
              });
            });
      }
      return null;
    });
exports.ouvrirChambreAttente = functions.firestore.document("societes" +
"/{societesId}")
    .onUpdate((change, context) => {
      console.log("updated");
      const newValue = change.after.data();
      const previousValue = change.before.data();

      if (change.after.data().etatChaine !=
      previousValue.after.data().etatChaine) {
        if (newValue.etatChaine == "activer") {
          admin
              .firestore()
              .collection("societes")
              .doc(newValue.id)
              .get().then((documentSnapshot) => {
                documentSnapshot.data().tours.forEach((tour) => {
                  admin
                      .firestore()
                      .collection("tours")
                      .doc(tour)
                      .get().then((documentSnapshot2) => {
                        if (documentSnapshot2.data().etat == "attente") {
                          admin
                              .firestore()
                              .collection("users")
                              .doc(documentSnapshot2.data().idUser)
                              .get().then((documentSnapshot3) => {
                                const payload = {
                                  notification: {
                                    title: "تم فتح غرفة الانتظار",
                                    body: "الشركة : " +newValue.nom,
                                  },
                                };
                                admin
                                    .messaging()
                                    .sendToDevice(documentSnapshot3.data().token
                                        , payload)
                                    .then((response) => {
                                      console.log("Successfully sent message:"
                                          , response);
                                    })
                                    .catch((error) => {
                                      console.log("Error sending message:"
                                          , error);
                                    });
                              });
                        }
                      });
                });
              });
        }
      }
      return null;
    });


