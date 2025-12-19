import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  Panel,
  ReactFlowProvider,
  ReactFlowInstance,
  NodeTypes,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { 
  Save, 
  Download, 
  Upload, 
  Play, 
  Settings,
  CheckCircle,
  AlertCircle,
  X,
  Plus,
  Trash2
} from 'lucide-react';

// Tipos de nós customizados
const StartNode = ({ data }: { data: any }) => (
  <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-lg p-4 min-w-[200px] shadow-lg">
    <Handle type="source" position={Position.Right} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <Play className="w-4 h-4" />
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Início do Fluxo'}</h4>
        <p className="text-sm opacity-90">Ponto inicial</p>
      </div>
    </div>
  </div>
);

const ChatNode = ({ data, selected }: { data: any; selected: boolean }) => (
  <div className={`bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-lg p-4 min-w-[200px] shadow-lg border-2 ${selected ? 'border-blue-300' : 'border-transparent'}`}>
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <Handle type="source" position={Position.Right} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">💬</span>
      </div>
      <div className="flex-1">
        <h4 className="font-bold">{data.title || 'Mensagem'}</h4>
        <p className="text-sm opacity-90 truncate">
          {data.content?.substring(0, 25) || 'Nova mensagem'}...
        </p>
      </div>
    </div>
  </div>
);

const ConditionalNode = ({ data, selected }: { data: any; selected: boolean }) => (
  <div className={`bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-lg p-4 min-w-[200px] shadow-lg border-2 ${selected ? 'border-yellow-300' : 'border-transparent'}`}>
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <Handle type="source" position={Position.Right} className="w-3 h-3" id="true" />
    <Handle type="source" position={Position.Right} className="w-3 h-3" id="false" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">❓</span>
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Condição'}</h4>
        <p className="text-sm opacity-90">Lógica condicional</p>
      </div>
    </div>
    <div className="mt-2 flex justify-between text-xs">
      <span className="bg-green-600 px-2 py-1 rounded">Verdadeiro</span>
      <span className="bg-red-600 px-2 py-1 rounded">Falso</span>
    </div>
  </div>
);

const TransferNode = ({ data, selected }: { data: any; selected: boolean }) => (
  <div className={`bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-lg p-4 min-w-[200px] shadow-lg border-2 ${selected ? 'border-indigo-300' : 'border-transparent'}`}>
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">👔</span>
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Transferência'}</h4>
        <p className="text-sm opacity-90">Para agente humano</p>
      </div>
    </div>
  </div>
);

const JumpNode = ({ data, selected }: { data: any; selected: boolean }) => (
  <div className={`bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-lg p-4 min-w-[200px] shadow-lg border-2 ${selected ? 'border-green-300' : 'border-transparent'}`}>
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">🔗</span>
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Saltar'}</h4>
        <p className="text-sm opacity-90">{data.flowName || 'Ir para outro fluxo'}</p>
      </div>
    </div>
  </div>
);

const EndNode = ({ data }: { data: any }) => (
  <div className="bg-gradient-to-br from-red-500 to-red-700 text-white rounded-lg p-4 min-w-[200px] shadow-lg">
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">⏹️</span>
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Fim do Fluxo'}</h4>
        <p className="text-sm opacity-90">Finalizar</p>
      </div>
    </div>
  </div>
);

const InactivityNode = ({ data, selected }: { data: any; selected: boolean }) => (
  <div className={`bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-lg p-4 min-w-[200px] shadow-lg border-2 ${selected ? 'border-orange-300' : 'border-transparent'}`}>
    <Handle type="target" position={Position.Left} className="w-3 h-3" />
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
        <span className="text-sm">⏰</span>
      </div>
      <div>
        <h4 className="font-bold">{data.title || 'Inatividade'}</h4>
        <p className="text-sm opacity-90">
          {data.minutes ? `${data.minutes} minutos` : 'Timeout'}
        </p>
      </div>
    </div>
  </div>
);

// Mapa de tipos de nós
const nodeTypes: NodeTypes = {
  StartFlow: StartNode,
  Chat: ChatNode,
  Conditional: ConditionalNode,
  TransferAgent: TransferNode,
  Jump: JumpNode,
  EndFlow: EndNode,
  StartInactivity: InactivityNode,
};

interface FlowEditorProps {
  flowId?: string;
  flowName?: string;
  onSave?: (flowData: any) => void;
  onClose?: () => void;
}

const FlowEditor: React.FC<FlowEditorProps> = ({ 
  flowId, 
  flowName = 'Novo Fluxo', 
  onSave, 
  onClose 
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showProperties, setShowProperties] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('unsaved');

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  // Inicializar com nó de início
  useEffect(() => {
    const initialNode = {
      id: 'start',
      type: 'StartFlow',
      position: { x: 100, y: 100 },
      data: { title: 'Início do Fluxo' },
    };
    setNodes([initialNode]);
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge = {
        ...params,
        id: `edge-${params.source}-${params.target}`,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#3b82f6', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      setSaveStatus('unsaved');
    },
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setShowProperties(true);
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      
      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance?.project({
        x: event.clientX,
        y: event.clientY,
      }) || { x: 0, y: 0 };
      
      const newNode = {
        id: `node_${Date.now()}`,
        type,
        position,
        data: { 
          title: `${type} ${nodes.length + 1}`,
          content: '',
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setSaveStatus('unsaved');
    },
    [reactFlowInstance, nodes.length, setNodes]
  );

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const validateFlow = () => {
    const errors: string[] = [];
    
    // Verificar nó de início
    const hasStart = nodes.some(node => node.type === 'StartFlow');
    if (!hasStart) {
      errors.push('Fluxo deve ter um nó de início');
    }
    
    // Verificar nó de fim
    const hasEnd = nodes.some(node => node.type === 'EndFlow');
    if (!hasEnd) {
      errors.push('Fluxo deve ter um nó de fim');
    }
    
    // Verificar nós conectados
    const connectedNodes = new Set();
    edges.forEach(edge => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    
    const orphanNodes = nodes.filter(node => 
      node.id !== 'start' && !connectedNodes.has(node.id)
    );
    
    if (orphanNodes.length > 0) {
      errors.push(`${orphanNodes.length} nós não estão conectados`);
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const saveFlow = async () => {
    setIsLoading(true);
    setSaveStatus('saving');
    
    try {
      const flowData = {
        id: flowId,
        name: flowName,
        nodes,
        edges,
        updated_at: new Date().toISOString(),
      };
      
      // Simular API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (onSave) {
        onSave(flowData);
      }
      
      setSaveStatus('saved');
      
      // Reset para não salvo após 3 segundos
      setTimeout(() => setSaveStatus('unsaved'), 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar fluxo. Tente novamente.');
    }
    
    setIsLoading(false);
  };

  const exportFlow = () => {
    const data = {
      flow_id: flowId,
      flow_name: flowName,
      ezflow_data: { nodes, edges },
      exported_at: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${flowName.replace(/\s+/g, '_')}.ezflow`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteNode = (nodeId: string) => {
    setNodes(nodes.filter(node => node.id !== nodeId));
    setEdges(edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
    setShowProperties(false);
    setSaveStatus('unsaved');
  };

  const getNodeIcon = (nodeType: string) => {
    const icons: Record<string, string> = {
      StartFlow: '▶️',
      Chat: '💬',
      Conditional: '❓',
      TransferAgent: '👔',
      Jump: '🔗',
      EndFlow: '⏹️',
      StartInactivity: '⏰',
    };
    return icons[nodeType] || '📄';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[90vh] m-4 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900">Editor EZFlow</h2>
            <span className="text-gray-500">|</span>
            <span className="text-gray-600">{flowName}</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              saveStatus === 'saved' ? 'bg-green-100 text-green-800' :
              saveStatus === 'saving' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {saveStatus === 'saved' ? 'Salvo' : 
               saveStatus === 'saving' ? 'Salvando...' : 'Não salvo'}
            </span>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={validateFlow}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Validar</span>
            </button>
            
            <button
              onClick={saveFlow}
              disabled={isLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Salvar</span>
            </button>
            
            <button
              onClick={exportFlow}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
            
            <button
              onClick={onClose}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
              <span>Fechar</span>
            </button>
          </div>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-6 mt-4">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Erros de Validação:</h3>
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                  {validationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Node Palette */}
          <div className="w-64 bg-gray-50 border-r border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Blocos</h3>
            <div className="space-y-2">
              {[
                { type: 'StartFlow', name: 'Início', desc: 'Ponto inicial' },
                { type: 'Chat', name: 'Mensagem', desc: 'Enviar mensagem' },
                { type: 'Conditional', name: 'Condição', desc: 'Lógica condicional' },
                { type: 'TransferAgent', name: 'Transferência', desc: 'Para humano' },
                { type: 'Jump', name: 'Saltar', desc: 'Outro fluxo' },
                { type: 'StartInactivity', name: 'Inatividade', desc: 'Timeout' },
                { type: 'EndFlow', name: 'Fim', desc: 'Finalizar' },
              ].map((node) => (
                <div
                  key={node.type}
                  onDragStart={(e) => onDragStart(e, node.type)}
                  draggable
                  className="p-3 bg-white rounded-lg border border-gray-200 cursor-grab hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{getNodeIcon(node.type)}</span>
                    <div>
                      <h4 className="font-medium text-gray-900">{node.name}</h4>
                      <p className="text-xs text-gray-600">{node.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Flow Canvas */}
          <div className="flex-1" ref={reactFlowWrapper}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={setReactFlowInstance}
              onNodeClick={onNodeClick}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="bottom-left"
            >
              <Controls />
              <MiniMap 
                nodeColor={(node) => {
                  const colors: Record<string, string> = {
                    StartFlow: '#7c3aed',
                    Chat: '#3b82f6',
                    Conditional: '#f59e0b',
                    TransferAgent: '#8b5cf6',
                    EndFlow: '#ef4444',
                    Jump: '#10b981',
                    StartInactivity: '#f97316',
                  };
                  return colors[node.type] || '#6b7280';
                }}
              />
              <Background variant="dots" gap={12} size={1} />
              
              <Panel position="top-right">
                <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
                  <div className="text-sm text-gray-600">
                    <div>📊 {nodes.length} nós</div>
                    <div>🔗 {edges.length} conexões</div>
                  </div>
                </div>
              </Panel>
            </ReactFlow>
          </div>

          {/* Properties Panel */}
          {showProperties && selectedNode && (
            <div className="w-80 bg-gray-50 border-l border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Propriedades</h3>
                <button
                  onClick={() => setShowProperties(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo
                  </label>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getNodeIcon(selectedNode.type)}</span>
                    <span className="text-sm text-gray-900">{selectedNode.type}</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título
                  </label>
                  <input
                    type="text"
                    value={selectedNode.data?.title || ''}
                    onChange={(e) => {
                      setNodes(nodes.map(node => 
                        node.id === selectedNode.id 
                          ? { ...node, data: { ...node.data, title: e.target.value } }
                          : node
                      ));
                      setSaveStatus('unsaved');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {selectedNode.type === 'Chat' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Conteúdo
                    </label>
                    <textarea
                      value={selectedNode.data?.content || ''}
                      onChange={(e) => {
                        setNodes(nodes.map(node => 
                          node.id === selectedNode.id 
                            ? { ...node, data: { ...node.data, content: e.target.value } }
                            : node
                        ));
                        setSaveStatus('unsaved');
                      }}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}

                {selectedNode.type === 'Jump' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fluxo de Destino
                    </label>
                    <select
                      value={selectedNode.data?.flowName || ''}
                      onChange={(e) => {
                        setNodes(nodes.map(node => 
                          node.id === selectedNode.id 
                            ? { ...node, data: { ...node.data, flowName: e.target.value } }
                            : node
                        ));
                        setSaveStatus('unsaved');
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Selecione um fluxo...</option>
                      <option value="Menu Principal">Menu Principal</option>
                      <option value="Suporte">Suporte</option>
                      <option value="Vendas">Vendas</option>
                    </select>
                  </div>
                )}

                {selectedNode.type === 'StartInactivity' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Timeout (minutos)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={selectedNode.data?.minutes || 10}
                      onChange={(e) => {
                        setNodes(nodes.map(node => 
                          node.id === selectedNode.id 
                            ? { ...node, data: { ...node.data, minutes: parseInt(e.target.value) } }
                            : node
                        ));
                        setSaveStatus('unsaved');
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}

                {selectedNode.id !== 'start' && (
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => deleteNode(selectedNode.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remover Bloco</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Provider component
const FlowEditorProvider: React.FC<FlowEditorProps> = (props) => {
  return (
    <ReactFlowProvider>
      <FlowEditor {...props} />
    </ReactFlowProvider>
  );
};

export default FlowEditorProvider;