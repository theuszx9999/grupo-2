// screens/CadastroPacienteScreen.js
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { adicionarPaciente, calcularIMC, classificarIMC } from '../utils/storage';

export default function CadastroPacienteScreen({ navigation }) {
    const [nome, setNome] = useState('');
    const [peso, setPeso] = useState('');
    const [altura, setAltura] = useState('');
    const [idade, setIdade] = useState('');
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [endereco, setEndereco] = useState('');
    const [imcResultado, setImcResultado] = useState(null);
    const [imcClassificacao, setImcClassificacao] = useState('');

    const handleCadastro = async () => {
        const parsedPeso = parseFloat(peso);
        const parsedAltura = parseFloat(altura);
        const parsedIdade = parseInt(idade);

        if (!nome.trim() || isNaN(parsedPeso) || isNaN(parsedAltura) || isNaN(parsedIdade) || parsedPeso <= 0 || parsedAltura <= 0 || parsedIdade < 0) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios com valores válidos.');
            return;
        }

        const imc = calcularIMC(parsedPeso, parsedAltura);
        const classificacao = classificarIMC(imc);

        const novoPaciente = {
            id: Date.now(),
            nome: nome.trim(),
            peso: parsedPeso,
            altura: parsedAltura,
            idade: parsedIdade,
            telefone: telefone.trim(),
            email: email.trim(),
            endereco: endereco.trim(),
            imc: imc ? imc.toFixed(2) : 'N/A',
            classificacao: classificacao,
        };

        try {
            await adicionarPaciente(novoPaciente);
            setImcResultado(novoPaciente.imc);
            setImcClassificacao(novoPaciente.classificacao);
            Alert.alert('Sucesso', 'Paciente cadastrado com sucesso!');

            // Limpa os campos após o cadastro
            setNome('');
            setPeso('');
            setAltura('');
            setIdade('');
            setTelefone('');
            setEmail('');
            setEndereco('');

            // Navega para a lista de pacientes após o cadastro bem-sucedido
            navigation.navigate('Lista Pacientes');

        } catch (error) {
            console.error("Erro ao cadastrar paciente:", error);
            Alert.alert('Erro', 'Ocorreu um erro ao cadastrar o paciente. Tente novamente.');
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 20}
        >
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Cadastro de Paciente</Text>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Nome:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Nome completo"
                        value={nome}
                        onChangeText={setNome}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Peso (kg):</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: 70.5"
                        keyboardType="numeric"
                        value={peso}
                        onChangeText={setPeso}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Altura (m):</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: 1.75"
                        keyboardType="numeric"
                        value={altura}
                        onChangeText={setAltura}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Idade:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: 30"
                        keyboardType="numeric"
                        value={idade}
                        onChangeText={setIdade}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Telefone:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="(XX) XXXXX-XXXX"
                        keyboardType="phone-pad"
                        value={telefone}
                        onChangeText={setTelefone}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Email:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="exemplo@email.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Endereço:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Rua, número, bairro, cidade"
                        value={endereco}
                        onChangeText={setEndereco}
                    />
                </View>

                <TouchableOpacity style={styles.buttonPrimary} onPress={handleCadastro}>
                    <Text style={styles.buttonText}>Cadastrar Paciente</Text>
                </TouchableOpacity>

                {imcResultado && (
                    <View style={styles.imcResult}>
                        <Text style={styles.imcResultTitle}>Resultado do IMC:</Text>
                        <Text style={styles.imcResultText}>Seu IMC é: <Text style={styles.imcResultValue}>{imcResultado}</Text></Text>
                        <Text style={styles.imcResultText}>Classificação: <Text style={styles.imcResultValue}>{imcClassificacao}</Text></Text>
                    </View>
                )}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: '#f8f9fa', // bg-light
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#007bff', // primary-color
        textAlign: 'center',
        marginBottom: 30,
    },
    formGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#343a40', // text-dark
        marginBottom: 5,
    },
    input: {
        backgroundColor: '#ffffff', // white
        borderWidth: 1,
        borderColor: '#dee2e6', // border-light
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        shadowColor: 'rgba(0,0,0,0.05)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 2,
    },
    buttonPrimary: {
        backgroundColor: '#007bff', // primary-color
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: 'rgba(0,0,0,0.15)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
    },
    buttonText: {
        color: '#ffffff', // white
        fontSize: 18,
        fontWeight: 'bold',
    },
    imcResult: {
        backgroundColor: '#28a745', // success-color
        padding: 20,
        borderRadius: 10,
        marginTop: 30,
        alignItems: 'center',
        shadowColor: 'rgba(0,0,0,0.15)',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.35,
        shadowRadius: 5.84,
        elevation: 10,
    },
    imcResultTitle: {
        color: '#ffffff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    imcResultText: {
        color: '#ffffff',
        fontSize: 18,
        marginBottom: 5,
    },
    imcResultValue: {
        fontWeight: 'bold',
    },
});