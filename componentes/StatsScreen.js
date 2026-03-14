
import React, { useState, useRef, useEffect } from "react";
import Ionicons from "react-native-vector-icons/Ionicons";
import { View, Text, StyleSheet, Switch, FlatList, Animated, Easing, TouchableOpacity, Alert, BackHandler, Platform, Modal, Pressable } from "react-native";

const DATA = [
    { id: "1", label: "Atención prenatal insuficiente", value: 2.581 },
    { id: "2", label: "Infección urinaria", value: 2.605 },
    { id: "3", label: "Infección vaginal", value: 2.523 },
    { id: "4", label: "Anemia", value: 2.193 },
    { id: "5", label: "Hipertensión gestacional", value: 1.724 },
    { id: "6", label: "Hábitos tóxicos", value: 1.691 },
    { id: "7", label: "PIC", value: 1.678 },
    { id: "8", label: "APP BPN", value: 1.536 },
    { id: "9", label: "EN no adecuado", value: 0.966 },
    { id: "10", label: "Hipertensión arterial", value: 0.816 },
    { id: "11", label: "GIP materno", value: 0.482 },
];

const DEVELOPERS = [
    {
        name: "Dra. Mayelin Hernández Rodríguez",
        phone: "+53 5 8366182",
        email: "hrmaye74@gmail.com",
    }
];

const B0 = -2.411;


const TOTAL_MAX = DATA.reduce((sum, item) => sum + item.value, 0);
const TOP_BAR_HEIGHT = 100;


export default function StatsScreen() {
    const [selected, setSelected] = useState([]);
    const percentAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;

    const [aboutVisible, setAboutVisible] = useState(false);
    const [exitAfterAbout, setExitAfterAbout] = useState(false);

    const [displayPercent, setDisplayPercent] = useState(0);


    //------------ Modifico la seleccion de un item ---------------------------
    const toggleItem = (item) => {
        setSelected((prev) =>
            prev.includes(item.id)
                ? prev.filter((i) => i !== item.id)
                : [...prev, item.id]
        );
    };


    const B0 = -2.411;

    const calculatePercent = (items) => {
        // z = B0 + Σ(bn * Xn)
        const z = DATA.reduce((acc, item) => {
            const Xn = items.includes(item.id) ? 1 : 0;
            return acc + item.value * Xn;
        }, B0);

        // función logística
        const probability = 1 / (1 + Math.exp(-z));

        // porcentaje
        //return probability * 100;
        return probability
    };


    // const calculatePercent = (items) => {
    //     const totalSelected = DATA.filter((item) =>
    //         items.includes(item.id)
    //     ).reduce((sum, item) => sum + item.value, 0);

    //     return (totalSelected / TOTAL_MAX) * 100;
    // };

    useEffect(() => {
        const newPercent = calculatePercent(selected);

        Animated.parallel([
            Animated.timing(percentAnim, {
                toValue: newPercent,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false,
            }),
            Animated.timing(progressAnim, {
                toValue: newPercent,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false,
            }),
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1.05,
                    duration: 120,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 120,
                    useNativeDriver: true,
                }),
            ]),
        ]).start();
    }, [selected]);

    useEffect(() => {
        const id = percentAnim.addListener(({ value }) => {
            setDisplayPercent(value.toFixed(4));
        });
        return () => percentAnim.removeListener(id);
    }, []);



    const handleExit = () => {
        if (Platform.OS === "android") {
            setTimeout(() => {
                Alert.alert(
                    "Cerrar aplicación",
                    "¿Desea finalizar la aplicación?",
                    [
                        { text: "Cancelar", style: "cancel" },
                        {
                            text: "Salir",
                            onPress: () => {

                               // setExitAfterAbout(true); // indicamos que después de cerrar modal se debe salir
                               // setAboutVisible(true);
                              BackHandler.exitApp()
                            }

                        },
                    ]
                );
            }, 100);
        }
    };

    // menu lateral
    const menuAnim = useRef(new Animated.Value(-260)).current;
    const [menuOpen, setMenuOpen] = useState(false);

    const toggleMenu = () => {
        const toValue = menuOpen ? -260 : 0;

        Animated.timing(menuAnim, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // animando 'left'
        }).start();

        setMenuOpen(!menuOpen);
    };

    //uno de los items de la lista
    const renderItem = ({ item }) => {
        const isEnabled = selected.includes(item.id);

        return (
            <View style={styles.row}>
                <Text style={styles.label}>{item.label}</Text>
                <Switch
                    value={isEnabled}
                    onValueChange={() => toggleItem(item)}
                    trackColor={{ false: "#D6E4F0", true: "#FFB020" }}
                    thumbColor={isEnabled ? "#FFFFFF" : "#8AA4C1"}
                    ios_backgroundColor="#D6E4F0"
                />
            </View>
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: "#F4F8FC" }}>
            {/* Barra superior */}
            {/* Barra superior */}
            <View style={styles.topBar}>
                {/* Lado izquierdo */}
                <TouchableOpacity onPress={toggleMenu} style={styles.menuButton}>
                    <Ionicons name="menu-outline" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Título centrado */}
                <Text style={styles.topBarTitle}>Modelo Predictivo</Text>

                {/* Botón salir */}
                <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
                    <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.exitButtonText}>Salir</Text>
                </TouchableOpacity>
            </View>


            {/* Overlay */}
            {menuOpen && !aboutVisible && (
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPress={toggleMenu}
                />
            )}

            {/* Menú lateral */}
            <Animated.View style={[styles.sideMenu, { left: menuAnim }]}>
                <Text style={styles.menuTitle}>Menú</Text>

                <TouchableOpacity style={styles.menuItem} onPress={() =>{
                        console.log("Abriendo modal Acerca de");
                        setAboutVisible(true)
                } }>
                    <Text style={styles.menuText}>Acerca de</Text>
                </TouchableOpacity>

                {/* <TouchableOpacity style={styles.menuItem} onPress={() => alert("Pacientes")}>
                    <Text style={styles.menuText}>Pacientes</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={() => alert("Reportes")}>
                    <Text style={styles.menuText}>Reportes</Text>
                </TouchableOpacity> */}
            </Animated.View>

            {/* Contenido principal */}
            <View style={{
                flex: 1,
                marginTop: TOP_BAR_HEIGHT,
                paddingHorizontal: 25,
                backgroundColor: BG,
            }}>
                {/* Elimina el header duplicado */}
                {/* <Text style={styles.header}>Modelo Predictivo </Text> */}

                <View style={styles.card}>
                    <Text style={styles.resultLabel}>Predicción bajo peso al nacer:</Text>

                    <Animated.Text
                        style={[styles.percent, { transform: [{ scale: scaleAnim }] }]}
                    >
                        {displayPercent}
                    </Animated.Text>

                    {/* <View style={styles.progressBarBackground}>
                        <Animated.View
                            style={[styles.progressBarFill, { width: progressWidth }]}
                        />
                    </View> */}
                </View>

                <View>
                    <Text style={styles.listaVariables}>  Variables en el modelo: </Text>


                </View>

                <FlatList
                    data={DATA}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingVertical: 20 }}
                    showsVerticalScrollIndicator={false}
                />
            </View>



            <Modal
                visible={aboutVisible}
                transparent={true}
               animationType="fade"
                onRequestClose={() => setAboutVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Acerca de la Aplicación</Text>
                        <Text style={styles.modalText}> Modelo Predictivo Bajo Peso</Text>
                        <Text style={styles.modalText}>Versión: 1.0.0</Text>
                         <Text style={styles.modalText}>4 marzo, 2026</Text>
                        <View style={{ marginTop: 10, width: "100%" }}>
                            {DEVELOPERS.map((dev, index) => (
                                <View key={index} style={{ marginBottom: 12, alignItems: "center" }}>
                                    <Text style={styles.modalTextName}>{dev.name}</Text>
                                    <Text style={styles.modalText}>Tel: {dev.phone}</Text>
                                    <Text style={styles.modalText}>Email: {dev.email}</Text>
                                </View>
                            ))}
                        </View>

                        {/* <Pressable
                            style={styles.closeButton}
                            onPress={() => setAboutVisible(false)}
                        >
                            <Text style={styles.closeButtonText}>Cerrar</Text>
                        </Pressable> */}
                        <Pressable
                            style={styles.closeButton}
                            onPress={() => {
                                setAboutVisible(false);
                                if (exitAfterAbout) {
                                    BackHandler.exitApp(); // Cierra la app después de cerrar el modal
                                }
                                setExitAfterAbout(false); // resetea el flag
                            }}
                        >
                            <Text style={styles.closeButtonText}>
                                {exitAfterAbout ? "Salir" : "Cerrar"}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

/* 🎨 Paleta médica light */
const BG = "#F4F8FC";        // Azul muy claro clínico
const CARD = "#FFFFFF";
const PRIMARY = "#1F4E79";   // Azul médico profundo
const ACCENT = "#FFB020";    // Amarillo/naranja profesional
const TEXT = "#1B2B40";
const MUTED = "#6C8AA6";
const BORDER = "#E3EDF5";
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BG,
        paddingHorizontal: 24,
        paddingTop: 100,
    },

    card: {
        backgroundColor: CARD,
        borderRadius: 20,
        paddingVertical: 32,
        paddingHorizontal: 20,
        alignItems: "center",
        marginBottom: 24,
        marginTop: 20,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },

    resultLabel: {
        fontSize: 12,
        color: MUTED,
        letterSpacing: 2,
        marginBottom: 12,
    },

    percent: {
        fontSize: 58,
        fontWeight: "700",
        color: PRIMARY,
    },

    progressBarBackground: {
        width: "100%",
        height: 6,
        backgroundColor: BORDER,
        borderRadius: 4,
        marginTop: 20,
        overflow: "hidden",
    },

    progressBarFill: {
        height: "100%",
        backgroundColor: ACCENT,
        borderRadius: 4,
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: BORDER,
    },

    label: {
        fontSize: 16,
        color: TEXT,
    },

    listaVariables: {
        fontSize: 18,
        color: TEXT,
        fontWeight: 700
    },

    // TopBar
    topBar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 100,
        backgroundColor: PRIMARY,
        paddingTop: 50,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 3,
        elevation: 6,
    },
    menuButton: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },
    topBarTitle: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "600",
        textAlign: "left",
        flex: 1,

    },
    exitButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#163B5C",
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    exitButtonText: {
        color: "#FFFFFF",
        marginLeft: 4,
        fontSize: 14,
        fontWeight: "500",
    },

    // Overlay cuando el menú está abierto
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.2)",
        zIndex: 2,
    },

    // Menú lateral
    sideMenu: {
        position: "absolute",
        top: 0,
        bottom: 0,
        width: 260,
        backgroundColor: "#FFFFFF",
        paddingTop: 80,
        paddingHorizontal: 20,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
        zIndex: 5,
    },
    menuTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: PRIMARY,
        marginBottom: 30,
    },
    menuItem: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E3EDF5",
    },
    menuText: {
        fontSize: 16,
        color: TEXT,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        width: "80%",
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 20,
        alignItems: "center",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 12,
        color: PRIMARY,
    },
    modalText: {
        fontSize: 16,
        marginBottom: 8,
        textAlign: "center",
        color: TEXT,
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: ACCENT,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    closeButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 16,
    },
    modalTextName: {
        fontSize: 16,
        fontWeight: "700",
        color: PRIMARY,
        marginBottom: 4,
    },
});
