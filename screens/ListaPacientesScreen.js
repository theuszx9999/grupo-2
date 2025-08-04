// screens/ListaPacientesScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Alert,
    TouchableOpacity,
    Modal,
    TextInput
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native'; // Importar para recarregar ao focar
import { getPacientes, excluirPaciente, editarPaciente, calcularIMC, classificarIMC } from '../utils/storage';

// Componente de Item da Lista (PatientCard)
const PatientCard = ({ paciente, onEdit, onDelete }) => (
    <View style={styles.card}>
        <Text style={styles.cardTitle}>{paciente.nome}</Text>
        <Text style={styles.cardDetail}>Idade: {paciente.idade}</Text>
        <Text style={styles.cardDetail}>Peso: {paciente.peso} kg</Text>
        <Text style={styles.cardDetail}>Altura: {paciente.altura} m</Text>
        <Text style={styles.cardDetail}>IMC: {paciente.imc}</Text>
        <Text style={styles.cardDetail}>Classificação: {paciente.classificacao}</Text>
        <Text style={styles.cardDetail}>Telefone: {paciente.telefone || 'N/A'}</Text>
        <Text style={styles.cardDetail}>Email: {paciente.email || 'N/A'}</Text>
        <Text style={styles.cardDetail}>Endereço: {paciente.endereco || 'N/A'}</Text>
        <View style={styles.cardActions}>
            <TouchableOpacity style={styles.buttonEdit} onPress={() => onEdit(paciente)}>
                <Text style={styles.buttonText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.buttonDelete} onPress={() => onDelete(paciente.id)}>
                <Text style={styles.buttonText}>Excluir</Text>
            </TouchableOpacity>
        </View>
    </View>
);

export default function ListaPacientesScreen() {
    const [pacientes, setPacientes] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [currentPaciente, setCurrentPaciente] = useState(null);
    const [editNome, setEditNome] = useState('');
    const [editPeso, setEditPeso] = useState('');
    const [editAltura, setEditAltura] = useState('');
    const [editIdade, setEditIdade] = useState('');
    const [editTelefone, setEditTelefone] = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editEndereco, setEditEndereco] = useState('');

    const carregarPacientes = async () => {
        const data = await getPacientes();
        setPacientes(data);
    };

    // Usa useFocusEffect para recarregar a lista sempre que a tela for focada
    useFocusEffect(
        useCallback(() => {
            carregarPacientes();
        }, [])
    );

    const handleDelete = async (id) => {
        Alert.alert(
            "Confirmar Exclusão",
            "Tem certeza que deseja excluir este paciente?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Excluir",
                    onPress: async () => {
                        try {
                            await excluirPaciente(id);
                            carregarPacientes(); // Recarrega a lista
                            Alert.alert('Sucesso', 'Paciente excluído com sucesso!');
                        } catch (error) {
                            console.error("Erro ao excluir paciente:", error);
                            Alert.alert('Erro', 'Ocorreu um erro ao excluir o paciente.');
                        }
                    },
                    style: "destructive"
                }
            ]
        );
    };

    const handleEditPress = (paciente) => {
        setCurrentPaciente(paciente);
        setEditNome(paciente.nome);
        setEditPeso(paciente.peso.toString());
        setEditAltura(paciente.altura.toString());
        setEditIdade(paciente.idade.toString());
        setEditTelefone(paciente.telefone);
        setEditEmail(paciente.email);
        setEditEndereco(paciente.endereco);
        setModalVisible(true);
    };

    const handleSaveEdit = async () => {
        if (!currentPaciente) return;

        const parsedPeso = parseFloat(editPeso);
        const parsedAltura = parseFloat(editAltura);
        const parsedIdade = parseInt(editIdade);

        if (!editNome.trim() || isNaN(parsedPeso) || isNaN(parsedAltura) || isNaN(parsedIdade) || parsedPeso <= 0 || parsedAltura <= 0 || parsedIdade < 0) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios com valores válidos.');
            return;
        }

        try {
            await editarPaciente(currentPaciente.id, {
                nome: editNome.trim(),
                peso: parsedPeso,
                altura: parsedAltura,
                idade: parsedIdade,
                telefone: editTelefone.trim(),
                email: editEmail.trim(),
                endereco: editEndereco.trim(),
                // IMC e classificação serão recalculados dentro de editarPaciente se peso/altura mudarem
            });
            setModalVisible(false);
            carregarPacientes(); // Recarrega a lista
            Alert.alert('Sucesso', 'Paciente atualizado com sucesso!');
        } catch (error) {
            console.error("Erro ao salvar edição:", error);
            Alert.alert('Erro', 'Ocorreu um erro ao atualizar o paciente.');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Pacientes Cadastrados</Text>
            {pacientes.length === 0 ? (
                <Text style={styles.noPatientsMessage}>Nenhum paciente cadastrado ainda.</Text>
            ) : (
                <FlatList
                    data={pacientes}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <PatientCard
                            paciente={item}
                            onEdit={handleEditPress}
                            onDelete={handleDelete}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}

            {/* Modal de Edição */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Editar Paciente</Text>
                        <TextInput style={styles.modalInput} placeholder="Nome" value={editNome} onChangeText={setEditNome} />
                        <TextInput style={styles.modalInput} placeholder="Peso (kg)" keyboardType="numeric" value={editPeso} onChangeText={setEditPeso} />
                        <TextInput style={styles.modalInput} placeholder="Altura (m)" keyboardType="numeric" value={editAltura} onChangeText={setEditAltura} />
                        <TextInput style={styles.modalInput} placeholder="Idade" keyboardType="numeric" value={editIdade} onChangeText={setEditIdade} />
                        <TextInput style={styles.modalInput} placeholder="Telefone" keyboardType="phone-pad" value={editTelefone} onChangeText={setEditTelefone} />
                        <TextInput style={styles.modalInput} placeholder="Email" keyboardType="email-address" value={editEmail} onChangeText={setEditEmail} />
                        <TextInput style={styles.modalInput} placeholder="Endereço" value={editEndereco} onChangeText={setEditEndereco} />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.buttonPrimary, styles.buttonModal]}
                                onPress={handleSaveEdit}
                            >
                                <Text style={styles.buttonText}>Salvar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.buttonSecondary, styles.buttonModal]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.buttonSecondaryText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8f9fa', // bg-light
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#007bff', // primary-color
        textAlign: 'center',
        marginBottom: 20,
    },
    listContent: {
        paddingBottom: 20,
    },
    noPatientsMessage: {
        textAlign: 'center',
        fontStyle: 'italic',
        color: '#6f757d', // text-light
        marginTop: 20,
        fontSize: 16,
    },
    card: {
        backgroundColor: '#ffffff', // white
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        shadowColor: 'rgba(0,0,0,0.1)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#343a40', // text-dark
        marginBottom: 5,
    },
    cardDetail: {
        fontSize: 15,
        color: '#6f757d', // text-light
        marginBottom: 3,
    },
    cardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
        gap: 10,
    },
    buttonEdit: {
        backgroundColor: '#007bff', // primary-color
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 5,
        alignItems: 'center',
    },
    buttonDelete: {
        backgroundColor: '#dc3545', // danger-color
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 5,
        alignItems: 'center',
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    // Modal Styles
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '90%',
        maxWidth: 500,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#007bff',
        marginBottom: 20,
    },
    modalInput: {
        backgroundColor: '#f0f0f0',
        width: '100%',
        padding: 10,
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#dee2e6',
        fontSize: 16,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 20,
    },
    buttonModal: {
        flex: 1,
        marginHorizontal: 5,
        paddingVertical: 12,
    },
    buttonSecondary: {
        backgroundColor: '#ffffff',
        borderWidth: 2,
        borderColor: '#007bff',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonSecondaryText: {
        color: '#007bff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});