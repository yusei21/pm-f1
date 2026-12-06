import { useState, useEffect, useLayoutEffect, useMemo } from 'react';
import {
  View, Text, Image, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, Modal, ScrollView,
} from 'react-native';
import { listarPilotos } from '../api';

// Carrega os pilotos e mostra a lista para seleção.
export default function TelaPilotos({ navigation: navegacao }) {
  const [pilotos, definirPilotos] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState(null);
  const [equipeSelecionada, definirEquipeSelecionada] = useState('Todas');
  const [modalFiltroVisivel, definirModalFiltroVisivel] = useState(false);

  useEffect(() => {
    listarPilotos()
      .then((dados) => definirPilotos(dados))
      .catch((falha) => definirErro(falha.message))
      .finally(() => definirCarregando(false));
  }, []);

  const equipes = useMemo(() => {
    const nomes = pilotos
      .map((p) => p.team_name)
      .filter((nome) => Boolean(nome));
    return ['Todas', ...Array.from(new Set(nomes))];
  }, [pilotos]);

  const pilotosFiltrados = useMemo(() => {
    if (equipeSelecionada === 'Todas') return pilotos;
    return pilotos.filter((p) => p.team_name === equipeSelecionada);
  }, [pilotos, equipeSelecionada]);

  useLayoutEffect(() => {
    navegacao.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={estilos.botaoFiltroHeader}
          onPress={() => definirModalFiltroVisivel(true)}
        >
          <Text style={estilos.textoFiltroHeader}>
            {equipeSelecionada === 'Todas' ? 'Filtrar' : equipeSelecionada}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navegacao, equipeSelecionada]);

  if (carregando) {
    return <ActivityIndicator size="large" color="#fff" style={estilos.container} />;
  }
  if (erro) {
    return (
      <View style={estilos.container}>
        <Text style={estilos.erro}>{erro}</Text>
        <TouchableOpacity style={estilos.botaoVoltar} onPress={() => navegacao.popToTop()}>
          <Text style={estilos.textoBotao}>Voltar à Tela Principal</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      {equipeSelecionada !== 'Todas' && (
        <TouchableOpacity
          style={estilos.barraFiltroAtivo}
          onPress={() => definirEquipeSelecionada('Todas')}
        >
          <Text style={estilos.textoFiltroAtivo}>
            Equipe: {equipeSelecionada}  ✕
          </Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={pilotosFiltrados}
        keyExtractor={(piloto) => String(piloto.driver_number)}
        renderItem={({ item: piloto }) => (
          <TouchableOpacity
            style={estilos.cartao}
            onPress={() => navegacao.navigate('Detalhes', {
              numero: piloto.driver_number,
              chaveSessao: piloto.session_key,
            })}
          >
            {piloto.headshot_url ? (
              <Image source={{ uri: piloto.headshot_url }} style={estilos.foto} />
            ) : (
              <View style={[estilos.foto, { backgroundColor: '#ddd' }]} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={estilos.nome}>{piloto.full_name}</Text>
              <Text style={estilos.equipe}>{piloto.team_name}</Text>
            </View>
            <Text style={estilos.numero}>#{piloto.driver_number}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={estilos.botaoVoltar} onPress={() => navegacao.popToTop()}>
        <Text style={estilos.textoBotao}>Voltar à Tela Principal</Text>
      </TouchableOpacity>

      <Modal
        visible={modalFiltroVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => definirModalFiltroVisivel(false)}
      >
        <TouchableOpacity
          style={estilos.fundoModal}
          activeOpacity={1}
          onPress={() => definirModalFiltroVisivel(false)}
        >
          <View style={estilos.caixaModal}>
            <Text style={estilos.tituloModal}>Filtrar por Equipe</Text>
            <ScrollView style={estilos.listaEquipes}>
              {equipes.map((equipe) => {
                const ativa = equipe === equipeSelecionada;
                return (
                  <TouchableOpacity
                    key={equipe}
                    style={[estilos.itemEquipe, ativa && estilos.itemEquipeAtiva]}
                    onPress={() => {
                      definirEquipeSelecionada(equipe);
                      definirModalFiltroVisivel(false);
                    }}
                  >
                    <Text style={[estilos.textoEquipe, ativa && estilos.textoEquipeAtiva]}>
                      {equipe}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
  },
  foto: { width: 56, height: 56, borderRadius: 28, marginRight: 12 },
  nome: { color: '#000', fontSize: 16, fontWeight: 'bold' },
  equipe: { color: '#555', fontSize: 14 },
  numero: { color: '#000', fontSize: 20, fontWeight: 'bold' },
  erro: { color: '#fff', textAlign: 'center', marginTop: 40, padding: 20 },
  botaoVoltar: { backgroundColor: '#fff', padding: 14, margin: 12, borderRadius: 10, alignItems: 'center' },
  textoBotao: { color: '#000', fontSize: 16, fontWeight: 'bold' },
  botaoFiltroHeader: {
    backgroundColor: '#222',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#444',
  },
  textoFiltroHeader: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  barraFiltroAtivo: {
    backgroundColor: '#222',
    marginHorizontal: 12,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  textoFiltroAtivo: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 24,
  },
  caixaModal: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: '#333',
  },
  tituloModal: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  listaEquipes: { maxHeight: 350 },
  itemEquipe: { paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
  itemEquipeAtiva: { backgroundColor: '#fff' },
  textoEquipe: { color: '#ddd', fontSize: 15 },
  textoEquipeAtiva: { color: '#000', fontWeight: 'bold' },
});
